import { Router } from "express";
import { createBooking } from "../controllers/booking.controller.js";
import { authenticate, authorizeRoles } from "../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizeRoles("TENANT"),
  createBooking
);

export default router;