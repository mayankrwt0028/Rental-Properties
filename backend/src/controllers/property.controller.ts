

import type { AuthRequest } from "../middleware/auth.middleware.js";
import { db } from "../prisma/db.js";
import { uploadToCloudinary } from "../utils/cloudinary-upload.js";
import type { Request, Response } from "express";
import {createPropertySchema,updatePropertySchema,} from "../validations/property.validation.js";

export const createProperty = async (
  req: AuthRequest,
  res: Response
) => {
  try {

    
const validation = createPropertySchema.safeParse(req.body);

if (!validation.success) {
  return res.status(400).json({
    success: false,
    message: "Validation failed",
    errors: validation.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    })),
  });
}

const { name, address, type, monthlyRent, description } = validation.data;

    const ownerId = req.user?.userId;

 

if (!ownerId) {
  return res.status(401).json({
    success: false,
    message: "Authentication required",
  });
}

    

    const property = await db.orm.public.Property.create({
      ownerId,
      name,
      address,
      type,
      monthlyRent: String(monthlyRent),
      description: description || null,
    });

    return res.status(201).json({
      success: true,
      message: "Property created successfully",
      property,
    });

  } catch (error) {
    console.error("Create property error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getAllProperties = async (
  req: Request,
  res: Response
) => {
  try {
    const properties = await db.orm.public.Property
      .where((property) =>
        property.status.in(["AVAILABLE", "RENTED"])
      )
      .all();

    return res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });
  } catch (error) {
    console.error("Get properties error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getPropertyById = async (
  req: Request,
  res: Response
) => {
  try {
    const  id  = String(req.params.id);

    const property = await db.orm.public.Property
      .whereUnique({ id })
      .first();

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    return res.status(200).json({
      success: true,
      property,
    });

  } catch (error) {
    console.error("Get property error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const updateProperty = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const id = String(req.params.id);
    const ownerId = req.user?.userId;

    if (!ownerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    
const validation = updatePropertySchema.safeParse(req.body);

if (!validation.success) {
  return res.status(400).json({
    success: false,
    message: "Validation failed",
    errors: validation.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    })),
  });
}

const { name, address, type, monthlyRent, description, status } =
  validation.data;


const updatedProperty = await db.orm.public.Property
  .where({ id, ownerId })
  .update({
    ...(name !== undefined && { name }),
    ...(address !== undefined && { address }),
    ...(type !== undefined && { type }),
    ...(monthlyRent !== undefined && {
      monthlyRent: String(monthlyRent),
    }),
    ...(description !== undefined && { description }),
    ...(status !== undefined && { status }),
  });

if (!updatedProperty) {
  return res.status(404).json({
    success: false,
    message: "Property not found or access denied",
  });
}

return res.status(200).json({
  success: true,
  message: "Property updated successfully",
  property: updatedProperty,
});

    return res.status(200).json({
      success: true,
      message: "Property updated successfully",
      property: updatedProperty,
    });

  } catch (error) {
    console.error("Update property error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const deleteProperty = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const id = String(req.params.id);
    const ownerId = req.user?.userId;

    if (!ownerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const deletedProperty = await db.orm.public.Property
      .where({ id, ownerId })
      .delete();

    if (!deletedProperty) {
      return res.status(404).json({
        success: false,
        message: "Property not found or you don't have permission",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Property deleted successfully",
      property: deletedProperty,
    });

  } catch (error) {
    console.error("Delete property error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getMyProperties = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const ownerId = req.user?.userId;

    if (!ownerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const properties = await db.orm.public.Property
      .where({ ownerId })
      .all();

    return res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });

  } catch (error) {
    console.error("Get my properties error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const uploadPropertyImage = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const ownerId = req.user?.userId;
    const propertyId = String(req.params.id);

    if (!ownerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image",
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


    const uploadedImage = await uploadToCloudinary(req.file.buffer);

    
    const updatedProperty = await db.orm.public.Property
      .where({ id: propertyId, ownerId })
      .update({
        imageUrl: uploadedImage.secure_url,
        cloudinaryPublicId: uploadedImage.public_id,
      });

    return res.status(200).json({
      success: true,
      message: "Property image uploaded successfully",
      data: updatedProperty,
    });

  } catch (error) {
    console.error("Property Image Upload Error:", error);

    return res.status(500).json({
      success: false,
      message: "Image upload failed",
    });
  }
};
