
import type { Request, Response } from "express";
import { signupSchema,loginSchema } from "../validations/auth.validation.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "../prisma/db.js";

import type { AuthRequest } from "../middleware/auth.middleware.js";

export const signup = async (req: Request, res: Response) => {
  try {

    const validation = signupSchema.safeParse(req.body);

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

const { name, email, password, role, phone } = validation.data;

        const normalizedEmail = String(email).trim().toLowerCase();

const existingUser = await db.orm.public.User
  .whereUnique({ email: normalizedEmail })
  .first();

if (existingUser) {
  return res.status(409).json({
    success: false,
    message: "Email already registered",
  });
}


    const passwordHash = await bcrypt.hash(password, 12);

   
    const user = await db.orm.public.User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      phone: phone || null,
      role,
    });

    
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET!,
      { expiresIn: "1d" }
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Signup error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const login = async (req: Request, res: Response) => {
  try {
 const validation = loginSchema.safeParse(req.body);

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

const { email, password } = validation.data;

 
    const normalizedEmail = String(email).trim().toLowerCase();

 
    const user = await db.orm.public.User
      .whereUnique({ email: normalizedEmail })
      .first();

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }


    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }


    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET!,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const user = await db.orm.public.User
      .whereUnique({ id: userId })
      .first();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
