import { Router } from "express";
// import { signup } from "../controllers/auth.controller.js";
import { signup, login, getMe } from "../controllers/auth.contoller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { createProperty } from "../controllers/property.controller.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", getMe, authenticate)
router.post( "/",authenticate,authorizeRoles("PROPERTY_OWNER"),createProperty);

export default router;

// {
//   "name": "Test Tenant",
//   "email": "tenant@example.com",
//   "password": "Tenant@123",
//   "phone": "9876543210",
//   "role": "TENANT"
// }

// {
//     "success": true,
//     "message": "Registration successful",
//     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIwMWEyMzEyYS02ZWU1LTcwMDMtYTU2Ny01MjIzM2EzNGNmMjgiLCJyb2xlIjoiUFJPUEVSVFlfT1dORVIiLCJpYXQiOjE3OTYxMjExOTQsImV4cCI6MTc5NjIwNzU5NH0.AuwH-GVpWFF2EURCdidmNiWMSzP_subBfPfciVNP6HQ",
//     "user": {
//         "id": "01a2312a-6ee5-7003-a567-52233a34cf28",
//         "name": "Mayank Rawat",
//         "email": "owner@example.com",
//         "role": "PROPERTY_OWNER"
//     }
// }

// {
//     "success": true,
//     "message": "Login successful",
//     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIwMWEyMzEyYS02ZWU1LTcwMDMtYTU2Ny01MjIzM2EzNGNmMjgiLCJyb2xlIjoiUFJPUEVSVFlfT1dORVIiLCJpYXQiOjE3OTYxMjEzMDUsImV4cCI6MTc5NjIwNzcwNX0.dKpmpoyCTiX3E12SR18wIMj2jm6j2sVG24pEEsQTTVY",
//     "user": {
//         "id": "01a2312a-6ee5-7003-a567-52233a34cf28",
//         "name": "Mayank Rawat",
//         "email": "owner@example.com",
//         "role": "PROPERTY_OWNER"
//     }
// }

// {
//     "success": true,
//     "message": "Login successful",
//     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIwMWEyMzEyYS02ZWU1LTcwMDMtYTU2Ny01MjIzM2EzNGNmMjgiLCJyb2xlIjoiUFJPUEVSVFlfT1dORVIiLCJpYXQiOjE3OTYxMjEzNzYsImV4cCI6MTc5NjIwNzc3Nn0.kls8922q5F50NV2N4NRLjRfpgP0K1uMhUjt6XQQg2rA",
//     "user": {
//         "id": "01a2312a-6ee5-7003-a567-52233a34cf28",
//         "name": "Mayank Rawat",
//         "email": "owner@example.com",
//         "role": "PROPERTY_OWNER"
//     }
// }

// {
//     "success": true,
//     "message": "Property created successfully",
//     "property": {
//         "address": "Sector 62, Noida",
//         "cloudinaryPublicId": null,
//         "createdAt": "2026-12-01T10:38:10.942Z",
//         "description": "Spacious apartment with parking and security.",
//         "id": "01a2312e-f5ff-71bc-bd04-f7c860be8ddb",
//         "imageUrl": null,
//         "monthlyRent": "25000.00",
//         "name": "Premium 2BHK Apartment",
//         "ownerId": "01a2312a-6ee5-7003-a567-52233a34cf28",
//         "status": "AVAILABLE",
//         "type": "APARTMENT",
//         "updatedAt": "2026-12-01T10:38:10.944Z"
//     }
// }
