import { z } from "zod";

export const individualSellerSchema = z.object({
  display_name: z.string().min(2, "Display name must be at least 2 characters"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
});

export const businessSellerSchema = z.object({
  legal_name: z.string().min(2, "Legal business name is required"),
  trade_name: z.string().optional(),
  business_type: z.enum(["RESELLER", "REFURBISHER", "RETAILER"]),
  gstin: z
    .string()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, "Enter a valid 15-character GSTIN")
    .optional()
    .or(z.literal("")),
  pan: z
    .string()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Enter a valid 10-character PAN")
    .optional()
    .or(z.literal("")),
  store_name: z.string().min(2, "Store name is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  description: z.string().optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email("Enter a valid registered user email"),
  role_title: z.enum(["MANAGER", "INVENTORY", "ORDERS", "FINANCE"]),
});
