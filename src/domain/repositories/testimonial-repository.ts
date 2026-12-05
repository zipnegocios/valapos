import type { BusinessType } from "../entities/lead";
import type { Testimonial, TestimonialStatus } from "../entities/testimonial";

export interface CreateTestimonialInput {
  authorName: string;
  businessName: string;
  businessType: BusinessType;
  city: string;
  quote: string;
  avatarUrl?: string | null;
  status?: TestimonialStatus;
  sortOrder?: number;
}

export interface UpdateTestimonialInput {
  authorName?: string;
  businessName?: string;
  businessType?: BusinessType;
  city?: string;
  quote?: string;
  avatarUrl?: string | null;
  status?: TestimonialStatus;
  sortOrder?: number;
}

export interface ITestimonialRepository {
  list(onlyPublished?: boolean): Promise<Testimonial[]>;
  findById(id: string): Promise<Testimonial | null>;
  create(input: CreateTestimonialInput): Promise<Testimonial>;
  update(id: string, input: UpdateTestimonialInput): Promise<Testimonial | null>;
  delete(id: string): Promise<boolean>;
}
