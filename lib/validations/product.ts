import { z } from 'zod';

export const productCreateSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  price: z.number().positive('Price must be greater than 0').max(999999),
  categoryId: z.string().uuid('Invalid category'),
  condition: z.enum(['new', 'like_new', 'used', 'fair']),
  images: z.array(z.string().url()).min(1, 'At least one image is required').max(5),
  reasonForSelling: z.string().min(5, 'Please provide a reason for selling').max(500).optional(),
});

export const productUpdateSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100).optional(),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000).optional(),
  price: z.number().positive('Price must be greater than 0').max(999999).optional(),
  categoryId: z.string().uuid('Invalid category').optional(),
  condition: z.enum(['new', 'like_new', 'used', 'fair']).optional(),
  images: z.array(z.string().url()).min(1, 'At least one image is required').max(5).optional(),
  reasonForSelling: z.string().min(5, 'Please provide a reason for selling').max(500).optional().nullable(),
});

export const productQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  sortBy: z.enum(['price_asc', 'price_desc', 'newest', 'oldest']).optional().default('newest'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
});

export type ProductCreateInput = z.infer<typeof productCreateSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type ProductQueryInput = z.infer<typeof productQuerySchema>;
