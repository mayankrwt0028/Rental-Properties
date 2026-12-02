
import { z } from "zod";

export const createPropertySchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters"),

  address: z.string().trim().min(5, "Address is required"),

  type: z.enum(["APARTMENT", "HOUSE", "COMMERCIAL"]),

  monthlyRent: z.coerce.number()
    .positive("Rent must be greater than zero"),

  description: z.string().optional(),
});

export const updatePropertySchema = z.object({
  name: z.string().trim().min(3).optional(),

  address: z.string().trim().min(5).optional(),

  type: z.enum(["APARTMENT", "HOUSE", "COMMERCIAL"]).optional(),

  monthlyRent: z.coerce.number().positive().optional(),

  description: z.string().optional(),

  status: z.enum(["AVAILABLE", "RENTED", "INACTIVE"]).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);

