// Reference: javascript_object_storage blueprint (public file uploading)
import type { Express } from "express";
import { storage } from "./storage";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { HybridStorageService } from "./hybridStorage";
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { z } from "zod";
import { insertCampaignSchema, insertVoteSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<void> {
  const hybridStorage = new HybridStorageService();
  const objectStorageService = hybridStorage.getReplitStorage();

  // Get all campaigns
  app.get("/api/campaigns", async (req, res) => {
    try {
      const campaigns = await storage.getAllCampaigns();
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching campaigns:", error);
      res.status(500).json({ error: "Failed to fetch campaigns" });
    }
  });

  // Get campaign with options
  app.get("/api/campaigns/:id", async (req, res) => {
    try {
      const campaign = await storage.getCampaignWithOptions(req.params.id);
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      res.json(campaign);
    } catch (error) {
      console.error("Error fetching campaign:", error);
      res.status(500).json({ error: "Failed to fetch campaign" });
    }
  });

  // Get campaign results
  app.get("/api/campaigns/:id/results", async (req, res) => {
    try {
      const campaign = await storage.getCampaignWithResults(req.params.id);
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      res.json(campaign);
    } catch (error) {
      console.error("Error fetching campaign results:", error);
      res.status(500).json({ error: "Failed to fetch campaign results" });
    }
  });

  // Create campaign
  app.post("/api/campaigns", async (req, res) => {
    try {
      const createCampaignSchema = insertCampaignSchema.extend({
        options: z.array(
          z.object({
            label: z.string(),
            imagePaths: z.array(z.string()),
          })
        ),
      });

      const validated = createCampaignSchema.parse(req.body);
      const { options, ...campaignData } = validated;

      const campaign = await storage.createCampaign(campaignData, options);
      res.status(201).json(campaign);
    } catch (error) {
      console.error("Error creating campaign:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create campaign" });
    }
  });

  // Delete campaign
  app.delete("/api/campaigns/:id", async (req, res) => {
    try {
      await storage.deleteCampaign(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting campaign:", error);
      res.status(500).json({ error: "Failed to delete campaign" });
    }
  });

  // Update campaign status
  app.patch("/api/campaigns/:id/status", async (req, res) => {
    try {
      const statusSchema = z.object({
        status: z.enum(["open", "closed"]),
      });

      const validated = statusSchema.parse(req.body);
      const campaign = await storage.updateCampaignStatus(req.params.id, validated.status);
      res.json(campaign);
    } catch (error) {
      console.error("Error updating campaign status:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update campaign status" });
    }
  });

  // Update campaign name
  app.patch("/api/campaigns/:id", async (req, res) => {
    try {
      const updateSchema = z.object({
        name: z.string().min(1, "Nome da campanha é obrigatório"),
      });

      const validated = updateSchema.parse(req.body);
      const campaign = await storage.updateCampaignName(req.params.id, validated.name);
      res.json(campaign);
    } catch (error) {
      console.error("Error updating campaign name:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update campaign name" });
    }
  });

  // Update campaign option label
  app.patch("/api/campaign-options/:id", async (req, res) => {
    try {
      const updateSchema = z.object({
        label: z.string().min(1, "Nome da opção é obrigatório"),
      });

      const validated = updateSchema.parse(req.body);
      const option = await storage.updateCampaignOptionLabel(req.params.id, validated.label);
      res.json(option);
    } catch (error) {
      console.error("Error updating campaign option label:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update campaign option label" });
    }
  });

  // Submit vote
  app.post("/api/campaigns/:campaignId/vote", async (req, res) => {
    try {
      const voteSchema = z.object({
        voterName: z.string().min(1),
        optionIds: z.array(z.string()),
      });

      const validated = voteSchema.parse(req.body);
      const { voterName, optionIds } = validated;
      const { campaignId } = req.params;

      // Verify campaign exists and get its options
      const campaign = await storage.getCampaignWithOptions(campaignId);
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }

      // Check if campaign is closed
      if (campaign.status === "closed") {
        return res.status(403).json({ error: "This campaign is closed and no longer accepts votes" });
      }

      // Validate that all optionIds belong to this campaign
      const validOptionIds = campaign.options.map(opt => opt.id);
      const invalidOptions = optionIds.filter(id => !validOptionIds.includes(id));
      
      if (invalidOptions.length > 0) {
        return res.status(400).json({ 
          error: "Invalid option IDs", 
          invalidOptions 
        });
      }

      // Create votes for each selected option
      const votes = await Promise.all(
        optionIds.map((optionId) =>
          storage.createVote({
            campaignId,
            optionId,
            voterName,
          })
        )
      );

      res.status(201).json({ success: true, votes });
    } catch (error) {
      console.error("Error submitting vote:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to submit vote" });
    }
  });

  // Object Storage: Get upload URL (works on both Replit and Vercel)
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const result = await hybridStorage.getUploadURL();
      res.json(result);
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Vercel Blob: Handle client upload (only used on Vercel)
  app.post("/api/objects/vercel-upload", async (req, res) => {
    try {
      const body = req.body as HandleUploadBody;
      
      const jsonResponse = await handleUpload({
        body,
        request: req,
        onBeforeGenerateToken: async (pathname) => {
          // Validate and set upload constraints
          return {
            allowedContentTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'],
            maximumSizeInBytes: 10 * 1024 * 1024, // 10MB
            addRandomSuffix: true,
          };
        },
        onUploadCompleted: async ({ blob }) => {
          console.log('Vercel Blob upload completed:', blob.url);
        },
      });

      // handleUpload returns either a token or upload confirmation
      return res.status(200).json(jsonResponse);
    } catch (error) {
      console.error('Error handling Vercel upload:', error);
      return res.status(400).json({ error: 'Upload failed' });
    }
  });

  // Object Storage: Normalize image URL (works on both Replit and Vercel)
  app.put("/api/campaign-images", async (req, res) => {
    if (!req.body.imageURL) {
      return res.status(400).json({ error: "imageURL is required" });
    }

    try {
      const objectPath = await hybridStorage.normalizeImageURL(req.body.imageURL);
      res.status(200).json({ objectPath });
    } catch (error) {
      console.error("Error normalizing image URL:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Object Storage: Serve uploaded objects (only needed for Replit)
  // On Vercel, Blob URLs are already public and served by Vercel
  app.get("/objects/:objectPath(*)", async (req, res) => {
    // Skip this route on Vercel - images are served directly from Blob storage
    if (hybridStorage.isVercelEnvironment()) {
      return res.status(404).json({ error: "Not found" });
    }

    try {
      if (!objectStorageService) {
        return res.status(500).json({ error: "Storage not available" });
      }
      
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });
}
