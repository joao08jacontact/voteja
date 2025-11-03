// Reference: javascript_database blueprint
import { 
  campaigns, 
  campaignOptions, 
  votes,
  type Campaign, 
  type InsertCampaign,
  type CampaignOption,
  type InsertCampaignOption,
  type Vote,
  type InsertVote,
  type CampaignWithOptions,
  type CampaignWithResults
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Campaigns
  getCampaign(id: string): Promise<Campaign | undefined>;
  getCampaignWithOptions(id: string): Promise<CampaignWithOptions | undefined>;
  getCampaignWithResults(id: string): Promise<CampaignWithResults | undefined>;
  getAllCampaigns(): Promise<CampaignWithOptions[]>;
  createCampaign(campaign: InsertCampaign, options: Omit<InsertCampaignOption, "campaignId">[]): Promise<Campaign>;
  deleteCampaign(id: string): Promise<void>;
  updateCampaignStatus(id: string, status: "open" | "closed"): Promise<Campaign>;
  updateCampaignName(id: string, name: string): Promise<Campaign>;
  
  // Campaign Options
  updateCampaignOptionLabel(id: string, label: string): Promise<CampaignOption>;

  // Votes
  createVote(vote: InsertVote): Promise<Vote>;
  getVotesByCampaign(campaignId: string): Promise<Vote[]>;
}

export class DatabaseStorage implements IStorage {
  async getCampaign(id: string): Promise<Campaign | undefined> {
    const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, id));
    return campaign || undefined;
  }

  async getCampaignWithOptions(id: string): Promise<CampaignWithOptions | undefined> {
    const campaign = await this.getCampaign(id);
    if (!campaign) return undefined;

    const options = await db
      .select()
      .from(campaignOptions)
      .where(eq(campaignOptions.campaignId, id))
      .orderBy(campaignOptions.label);

    return {
      ...campaign,
      options,
    };
  }

  async getCampaignWithResults(id: string): Promise<CampaignWithResults | undefined> {
    const campaign = await this.getCampaign(id);
    if (!campaign) return undefined;

    const options = await db
      .select()
      .from(campaignOptions)
      .where(eq(campaignOptions.campaignId, id))
      .orderBy(campaignOptions.label);

    const optionsWithResults = await Promise.all(
      options.map(async (option) => {
        const optionVotes = await db
          .select({
            voterName: votes.voterName,
            createdAt: votes.createdAt,
          })
          .from(votes)
          .where(eq(votes.optionId, option.id))
          .orderBy(desc(votes.createdAt));

        return {
          ...option,
          voteCount: optionVotes.length,
          votes: optionVotes,
        };
      })
    );

    const totalVotes = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(votes)
      .where(eq(votes.campaignId, id));

    return {
      ...campaign,
      options: optionsWithResults,
      totalVotes: totalVotes[0]?.count || 0,
    };
  }

  async getAllCampaigns(): Promise<CampaignWithOptions[]> {
    const allCampaigns = await db
      .select()
      .from(campaigns)
      .orderBy(desc(campaigns.createdAt));

    const campaignsWithOptions = await Promise.all(
      allCampaigns.map(async (campaign) => {
        const options = await db
          .select()
          .from(campaignOptions)
          .where(eq(campaignOptions.campaignId, campaign.id))
          .orderBy(campaignOptions.label);

        return {
          ...campaign,
          options,
        };
      })
    );

    return campaignsWithOptions;
  }

  async createCampaign(campaign: InsertCampaign, options: Omit<InsertCampaignOption, "campaignId">[]): Promise<Campaign> {
    const [newCampaign] = await db
      .insert(campaigns)
      .values(campaign)
      .returning();

    if (options.length > 0) {
      await db.insert(campaignOptions).values(
        options.map((opt) => ({
          ...opt,
          campaignId: newCampaign.id,
        }))
      );
    }

    return newCampaign;
  }

  async deleteCampaign(id: string): Promise<void> {
    await db.delete(campaigns).where(eq(campaigns.id, id));
  }

  async updateCampaignStatus(id: string, status: "open" | "closed"): Promise<Campaign> {
    const [updated] = await db
      .update(campaigns)
      .set({ status })
      .where(eq(campaigns.id, id))
      .returning();
    return updated;
  }

  async updateCampaignName(id: string, name: string): Promise<Campaign> {
    const [updated] = await db
      .update(campaigns)
      .set({ name })
      .where(eq(campaigns.id, id))
      .returning();
    return updated;
  }

  async updateCampaignOptionLabel(id: string, label: string): Promise<CampaignOption> {
    const [updated] = await db
      .update(campaignOptions)
      .set({ label })
      .where(eq(campaignOptions.id, id))
      .returning();
    return updated;
  }

  async createVote(vote: InsertVote): Promise<Vote> {
    const [newVote] = await db
      .insert(votes)
      .values(vote)
      .returning();
    return newVote;
  }

  async getVotesByCampaign(campaignId: string): Promise<Vote[]> {
    return await db
      .select()
      .from(votes)
      .where(eq(votes.campaignId, campaignId))
      .orderBy(desc(votes.createdAt));
  }
}

export const storage = new DatabaseStorage();
