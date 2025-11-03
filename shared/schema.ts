import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Campaigns table
export const campaigns = pgTable("campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  operation: text("operation").notNull(),
  date: timestamp("date").notNull(),
  votingMode: text("voting_mode").notNull(), // 'single' or 'multiple'
  status: text("status").notNull().default("open"), // 'open' or 'closed'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Campaign options table
export const campaignOptions = pgTable("campaign_options", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull().references(() => campaigns.id, { onDelete: "cascade" }),
  label: text("label").notNull(), // A, B, C, etc.
  imagePaths: text("image_paths").array().notNull().default(sql`ARRAY[]::text[]`),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Votes table
export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").notNull().references(() => campaigns.id, { onDelete: "cascade" }),
  optionId: varchar("option_id").notNull().references(() => campaignOptions.id, { onDelete: "cascade" }),
  voterName: text("voter_name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const campaignsRelations = relations(campaigns, ({ many }) => ({
  options: many(campaignOptions),
  votes: many(votes),
}));

export const campaignOptionsRelations = relations(campaignOptions, ({ one, many }) => ({
  campaign: one(campaigns, {
    fields: [campaignOptions.campaignId],
    references: [campaigns.id],
  }),
  votes: many(votes),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  campaign: one(campaigns, {
    fields: [votes.campaignId],
    references: [campaigns.id],
  }),
  option: one(campaignOptions, {
    fields: [votes.optionId],
    references: [campaignOptions.id],
  }),
}));

// Insert schemas
export const insertCampaignSchema = createInsertSchema(campaigns).omit({
  id: true,
  createdAt: true,
  status: true,
}).extend({
  name: z.string().min(1, "Nome da campanha é obrigatório"),
  operation: z.string().min(1, "Operação é obrigatória"),
  date: z.coerce.date(),
  votingMode: z.enum(["single", "multiple"]),
});

export const insertCampaignOptionSchema = createInsertSchema(campaignOptions).omit({
  id: true,
  createdAt: true,
}).extend({
  label: z.string().min(1),
  imagePaths: z.array(z.string()).min(1, "Pelo menos uma imagem é obrigatória"),
});

export const insertVoteSchema = createInsertSchema(votes).omit({
  id: true,
  createdAt: true,
}).extend({
  voterName: z.string().min(1, "Nome é obrigatório"),
});

// Types
export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;

export type CampaignOption = typeof campaignOptions.$inferSelect;
export type InsertCampaignOption = z.infer<typeof insertCampaignOptionSchema>;

export type Vote = typeof votes.$inferSelect;
export type InsertVote = z.infer<typeof insertVoteSchema>;

// Combined types for API responses
export type CampaignWithOptions = Campaign & {
  options: CampaignOption[];
};

export type CampaignWithResults = Campaign & {
  options: (CampaignOption & {
    voteCount: number;
    votes: { voterName: string; createdAt: Date }[];
  })[];
  totalVotes: number;
};
