import type { Response } from "express";
import { randomUUID } from "crypto";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { createBookingSchema } from "../validations/booking.validation.js";
import { pool } from "../prisma/db.js";

export const createBooking = async (
  req: AuthRequest,
  res: Response
) => {
  const validation = createBookingSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: validation.error.issues[0]?.message,
    });
  }

  const tenantId = req.user?.userId;

  if (!tenantId) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  const { propertyId } = validation.data;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const propertyResult = await client.query(
      `UPDATE properties
       SET status = 'RENTED', "updatedAt" = NOW()
       WHERE id = $1 AND status = 'AVAILABLE'
       RETURNING "monthlyRent"`,
      [propertyId]
    );

    if (propertyResult.rowCount === 0) {
      await client.query("ROLLBACK");

      const existingProperty = await pool.query(
        `SELECT id FROM properties WHERE id = $1`,
        [propertyId]
      );

      return res.status(existingProperty.rowCount ? 409 : 404).json({
        success: false,
        message: existingProperty.rowCount
          ? "Property is no longer available"
          : "Property not found",
      });
    }

    const amount = propertyResult.rows[0].monthlyRent;

    const bookingResult = await client.query(
      `INSERT INTO bookings
       (id, "propertyId", "tenantId", amount, status, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, 'CONFIRMED', NOW(), NOW())
       RETURNING *`,
      [randomUUID(), propertyId, tenantId, amount]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Demo payment successful. Booking confirmed!",
      booking: bookingResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Booking failed",
    });
  } finally {
    client.release();
  }
};