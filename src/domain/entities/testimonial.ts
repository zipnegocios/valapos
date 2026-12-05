import type { BusinessType } from "./lead";

export const TESTIMONIAL_STATUSES = ["draft", "published"] as const;
export type TestimonialStatus = (typeof TESTIMONIAL_STATUSES)[number];

export interface Testimonial {
  id: string;
  authorName: string;
  businessName: string;
  businessType: BusinessType;
  city: string;
  quote: string;
  avatarUrl: string | null;
  status: TestimonialStatus;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}
