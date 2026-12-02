"use client";

import Dexie, { type Table } from "dexie";
import type { Brand, Campaign, SocialContent } from "./schema";

class SocialStudioDatabase extends Dexie {
  brands!: Table<Brand, string>;
  content!: Table<SocialContent, string>;
  campaigns!: Table<Campaign, string>;

  constructor() {
    super("eizora-social-studio");
    this.version(1).stores({
      brands: "id, name, industry, updatedAt",
      content: "id, brandId, platform, status, scheduledFor, campaignId, updatedAt",
      campaigns: "id, brandId, status, startsAt, updatedAt",
    });
  }
}

export const db = new SocialStudioDatabase();
