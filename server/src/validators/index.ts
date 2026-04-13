import { z } from 'zod';

// User schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1, 'Name is required').optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  avatar: z.string().url().optional(),
});

// Question schemas
export const createQuestionSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  categoryId: z.string().uuid('Invalid category ID'),
  tags: z.string().optional(),
  correctOptionId: z.string().uuid('Correct option must be specified'),
  explanation: z.string().optional(),
  source: z.string().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  options: z.array(
    z.object({
      label: z.string().length(1, 'Option label must be a single character'),
      content: z.string().min(1, 'Option content is required'),
      isCorrect: z.boolean().optional(),
      explanation: z.string().optional(),
    })
  ).min(2, 'At least 2 options are required'),
});

export const updateQuestionSchema = createQuestionSchema.partial();

export const questionQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  categoryId: z.string().uuid().optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
  search: z.string().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  tags: z.string().optional(),
});

// Answer schema
export const submitAnswerSchema = z.object({
  questionId: z.string().uuid('Invalid question ID'),
  optionId: z.string().uuid('Invalid option ID'),
  timeSpent: z.number().int().positive().default(0),
});

// Category schema
export const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  description: z.string().optional(),
  parentId: z.string().uuid().optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type UpdateQuestionInput = z.infer<typeof updateQuestionSchema>;
export type QuestionQuery = z.infer<typeof questionQuerySchema>;
export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
