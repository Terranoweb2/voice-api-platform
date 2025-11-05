import { Request, Response, NextFunction } from "express";
import { z, ZodSchema } from "zod";

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: "Validation error",
          details: error.errors,
        });
      } else {
        res.status(400).json({ error: "Invalid request body" });
      }
    }
  };
}

export function validateQuery<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      req.query = schema.parse(req.query) as any;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: "Validation error",
          details: error.errors,
        });
      } else {
        res.status(400).json({ error: "Invalid query parameters" });
      }
    }
  };
}

export const schemas = {
  tts: z.object({
    text: z.string().min(1).max(5000),
    voice: z.string().optional().default("fr_FR-siwis-medium"),
    format: z.string().optional().default("wav"),
  }),

  login: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),

  signup: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),

  createApiKey: z.object({
    label: z.string().min(1).max(100).optional(),
    name: z.string().min(1).max(100).optional(),
  }).refine(data => data.label || data.name, {
    message: "Either label or name must be provided",
  }),

  createSubscription: z.object({
    planId: z.string().uuid(),
    provider: z.enum(["stripe", "paystack"]),
  }),
};
