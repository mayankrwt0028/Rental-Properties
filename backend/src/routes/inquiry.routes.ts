import { Router } from "express";
import { createInquiry, getMyInquiries, getPropertyInquiries, updateInquiryStatus} from "../controllers/inquiry.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router()

router.post(
  "/",
  authenticate,
  authorizeRoles("TENANT"),
  createInquiry
);

router.get("/my-inquiries",authenticate,authorizeRoles("TENANT"),getMyInquiries );

router.get("/property/:propertyId",authenticate,authorizeRoles("PROPERTY_OWNER"),getPropertyInquiries );

router.patch("/:id/status",authenticate,authorizeRoles("PROPERTY_OWNER"),updateInquiryStatus);

export default router;