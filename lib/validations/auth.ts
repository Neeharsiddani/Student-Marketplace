import { z } from 'zod';

export const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  studentId: z.string().min(1, 'Student ID is required'),
  campusName: z.string().min(1, 'Campus name is required'),
});

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100, 'Full name is too long'),
  studentId: z.string().min(1, 'Student ID is required').max(50, 'Student ID is too long'),
  campusName: z.string().min(1, 'Campus name is required').max(100, 'Campus name is too long'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  avatarUrl: z.string().url().optional().nullable(),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
