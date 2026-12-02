export type BrandVoice = "professional" | "friendly" | "bold" | "playful" | "minimal" | "custom";
export type ContentStatus = "idea" | "draft" | "ready" | "published";

export interface Brand {
  id: string;
  name: string;
  description: string;
  industry: string;
  audience: string;
  voice: BrandVoice;
  customVoice?: string;
  primaryColor: string;
  secondaryColor: string;
  logoDataUrl?: string;
  contentPillars: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SocialContent {
  id: string;
  brandId: string;
  title: string;
  platform: "instagram" | "facebook" | "linkedin" | "tiktok";
  format: "post" | "carousel" | "story" | "reel" | "text";
  caption: string;
  hashtags: string[];
  status: ContentStatus;
  scheduledFor?: string;
  campaignId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: string;
  brandId: string;
  name: string;
  objective: string;
  audience: string;
  keyMessage: string;
  startsAt?: string;
  endsAt?: string;
  status: "planning" | "active" | "completed";
  createdAt: string;
  updatedAt: string;
}
