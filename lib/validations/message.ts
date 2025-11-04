import { z } from 'zod';

export const messageCreateSchema = z.object({
  receiverId: z.string().uuid('Invalid receiver ID'),
  productId: z.string().uuid('Invalid product ID').optional().nullable(),
  content: z.string().min(1, 'Message cannot be empty').max(1000),
});

export type MessageCreateInput = z.infer<typeof messageCreateSchema>;

