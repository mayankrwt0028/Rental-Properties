import { db } from "./prisma/db.js";

try {
  const users = await db.orm.public.User.all();

  console.log("Database connected successfully!");
  console.log("Users:", users);
} catch (error) {
  console.error("Database connection failed:", error);
} finally {
  await db.close();
}