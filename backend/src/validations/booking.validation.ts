import { z } from "zod";

export const createBookingSchema = z.object({
  propertyId: z.string().uuid("Invalid property ID"),
});