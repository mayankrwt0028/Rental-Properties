
import { Router } from "express";
import { createProperty, getAllProperties, getPropertyById, updateProperty, deleteProperty, getMyProperties } from "../controllers/property.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import { uploadPropertyImage } from "../controllers/property.controller.js";
import upload from "../middleware/upload.middleware.js";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizeRoles("PROPERTY_OWNER"),
  createProperty
);

router.get("/", getAllProperties);

router.get("/my-properties",authenticate,authorizeRoles("PROPERTY_OWNER"),getMyProperties);

router.get("/:id", getPropertyById);

router.put("/:id",authenticate,authorizeRoles("PROPERTY_OWNER"),updateProperty);

router.delete("/:id",authenticate,authorizeRoles("PROPERTY_OWNER"),deleteProperty);

router.post("/:id/image",authenticate,authorizeRoles("PROPERTY_OWNER"),upload.single("image"),uploadPropertyImage);

export default router;
