import { Hono } from "hono";
import { db } from "@/db/drizzle";
import { userSettings, insertUserSettingsSchema } from "@/db/schema";
import { clerkMiddleware, getAuth } from "@hono/clerk-auth";
import { zValidator } from "@hono/zod-validator";
import { createId } from "@paralleldrive/cuid2";
import { eq } from "drizzle-orm";
import { z } from "zod";

const app = new Hono()
  .get("/", clerkMiddleware(), async (c) => {
    const auth = getAuth(c);

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const [data] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, auth.userId));

    // If no settings exist, return defaults
    if (!data) {
      return c.json({
        data: {
          id: createId(),
          userId: auth.userId,
          currency: "USD",
          dateFormat: "MM/DD/YYYY",
          theme: "light",
          emailNotifications: 1,
          budgetAlerts: 1,
          monthlyBudgetLimit: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
    }

    return c.json({ data });
  })
  .post(
    "/",
    clerkMiddleware(),
    zValidator(
      "json",
      z.object({
        currency: z.string(),
        dateFormat: z.string(),
        theme: z.string(),
        emailNotifications: z.number(),
        budgetAlerts: z.number(),
        monthlyBudgetLimit: z.number().nullable().optional(),
      })
    ),
    async (c) => {
      const auth = getAuth(c);
      const values = c.req.valid("json");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      // Check if settings already exist
      const [existing] = await db
        .select()
        .from(userSettings)
        .where(eq(userSettings.userId, auth.userId));

      if (existing) {
        // Update existing settings
        const [data] = await db
          .update(userSettings)
          .set({
            ...values,
            updatedAt: new Date(),
          })
          .where(eq(userSettings.userId, auth.userId))
          .returning();

        return c.json({ data });
      } else {
        // Create new settings
        const [data] = await db
          .insert(userSettings)
          .values({
            id: createId(),
            userId: auth.userId,
            ...values,
          })
          .returning();

        return c.json({ data });
      }
    }
  );

export default app;