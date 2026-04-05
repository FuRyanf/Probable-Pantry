import { z } from 'zod';

export const pantryItemSchema = z.object({
  displayName: z.string().min(1),
  category: z.string().optional().nullable(),
  quantityValue: z.coerce.number().optional().nullable(),
  quantityUnit: z.string().optional().nullable(),
  packCount: z.coerce.number().int().optional().nullable(),
  location: z.string().optional().nullable(),
  lowStockThreshold: z.coerce.number().optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const chatRequestSchema = z.object({
  message: z.string().min(1),
});

export const consumeSchema = z.object({
  amount: z.coerce.number().optional().nullable(),
});
