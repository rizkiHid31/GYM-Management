export type MembershipType = "monthly" | "visit";
export type PaymentMethod = "cash" | "transfer" | "qris";
export type ProductCategory = "drink" | "supplement" | "other";
export type DiscountType = "percentage" | "fixed";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
