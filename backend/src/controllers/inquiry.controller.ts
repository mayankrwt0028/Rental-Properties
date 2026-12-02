import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { db } from "../prisma/db.js";

export const createInquiry = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user?.userId;
    const propertyId = String(req.body.propertyId ?? "");
    const message = req.body.message;

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!propertyId) {
      return res.status(400).json({
        success: false,
        message: "Property ID is required",
      });
    }


    const property = await db.orm.public.Property
      .whereUnique({ id: propertyId })
      .first();

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }


    if (property.status !== "AVAILABLE") {
      return res.status(400).json({
        success: false,
        message: "This property is not available",
      });
    }


    const inquiry = await db.orm.public.TenantInquiry.create({
      propertyId,
      tenantId,
      message: message ? String(message).trim() : null,
    });
 

    return res.status(201).json({
      success: true,
      message: "Inquiry submitted successfully",
      data: inquiry,
    });

  } catch (error) {
    console.error("Create Inquiry Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getMyInquiries = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user?.userId;

    if (!tenantId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const inquiries = await db.orm.public.TenantInquiry
      .where({ tenantId })
      .all();

    const inquiriesWithProperty = await Promise.all(
      inquiries.map(async (inquiry) => {
        const property = await db.orm.public.Property
          .whereUnique({ id: inquiry.propertyId })
          .first();

        return {
          ...inquiry,
          property,
        };
      })
    );

    return res.status(200).json({
      success: true,
      count: inquiriesWithProperty.length,
      data: inquiriesWithProperty,
    });
  } catch (error) {
    console.error("Get My Inquiries Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getPropertyInquiries = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const ownerId = req.user?.userId;
    const propertyId = String(req.params.propertyId);

    if (!ownerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const property = await db.orm.public.Property
      .whereUnique({ id: propertyId })
      .first();

    if (!property || property.ownerId !== ownerId) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    const inquiries = await db.orm.public.TenantInquiry
      .where({ propertyId })
      .all();

    const inquiriesWithTenant = await Promise.all(
      inquiries.map(async (inquiry) => {
        const tenant = await db.orm.public.User
          .whereUnique({ id: inquiry.tenantId })
          .first();

        return {
          ...inquiry,
          tenant: tenant
            ? {
                name: tenant.name,
                email: tenant.email,
              }
            : null,
        };
      })
    );

    return res.status(200).json({
      success: true,
      count: inquiriesWithTenant.length,
      data: inquiriesWithTenant,
    });

  } catch (error) {
    console.error("Get Property Inquiries Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const updateInquiryStatus = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const ownerId = req.user?.userId;
    const inquiryId = String(req.params.id);
    const { status } = req.body;

    if (!ownerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const allowedStatuses = ["NEW", "CONTACTED", "CLOSED"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry status",
      });
    }


    const inquiry = await db.orm.public.TenantInquiry
      .whereUnique({ id: inquiryId })
      .first();

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found",
      });
    }


    const property = await db.orm.public.Property
      .whereUnique({ id: inquiry.propertyId })
      .first();

    if (!property || property.ownerId !== ownerId) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this inquiry",
      });
    }

 
    const updatedInquiry = await db.orm.public.TenantInquiry
      .where({ id: inquiryId })
      .update({ status });

    return res.status(200).json({
      success: true,
      message: "Inquiry status updated successfully",
      data: updatedInquiry,
    });

  } catch (error) {
    console.error("Update Inquiry Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

