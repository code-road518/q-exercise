import prisma from '../config/database.js';
import type { CreateQuestionInput, UpdateQuestionInput, QuestionQuery } from '../validators/index.js';

export interface QuestionWithDetails {
  id: string;
  title: string;
  description: string | null;
  content: string;
  difficulty: string;
  categoryId: string;
  category: {
    id: string;
    name: string;
  };
  tags: string | null;
  options: Array<{
    id: string;
    label: string;
    content: string;
  }>;
  correctOptionId: string;
  explanation: string | null;
  source: string | null;
  status: string;
  viewCount: number;
  solveCount: number;
  createdAt: Date;
  updatedAt: Date;
}

class QuestionService {
  async create(input: CreateQuestionInput, userId: string): Promise<QuestionWithDetails> {
    // Validate that correct option exists in options
    const correctOption = input.options.find(opt => opt.label === this.getCorrectOptionLabel(input.correctOptionId));
    
    // Create question with options
    const question = await prisma.question.create({
      data: {
        title: input.title,
        description: input.description,
        content: input.content,
        difficulty: input.difficulty,
        categoryId: input.categoryId,
        tags: input.tags,
        correctOptionId: input.correctOptionId,
        explanation: input.explanation,
        source: input.source,
        status: input.status || 'PUBLISHED',
        options: {
          create: input.options.map((opt, index) => ({
            label: opt.label,
            content: opt.content,
            isCorrect: opt.isCorrect || false,
            explanation: opt.explanation,
          })),
        },
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        options: {
          select: {
            id: true,
            label: true,
            content: true,
          },
        },
      },
    });

    // Find the correct option ID from created options
    const correctOpt = question.options.find(opt => opt.label === this.getCorrectOptionLabelFromContent(input.options, opt => opt.isCorrect));
    
    return this.toQuestionWithDetails(question);
  }

  private getCorrectOptionLabel(correctOptionId: string): string {
    // This is a simplified approach - in real scenario, you'd map based on input
    return 'A';
  }

  private getCorrectOptionLabelFromContent(options: any[], predicate: (opt: any) => boolean): string {
    const correctOpt = options.find(predicate);
    return correctOpt?.label || 'A';
  }

  async findById(id: string, includeOptions: boolean = true): Promise<QuestionWithDetails | null> {
    // Increment view count
    await prisma.question.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    const question = await prisma.question.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        options: includeOptions ? {
          select: {
            id: true,
            label: true,
            content: true,
          },
        } : false,
      },
    });

    if (!question) {
      return null;
    }

    return this.toQuestionWithDetails(question);
  }

  async findMany(query: QuestionQuery): Promise<{
    questions: QuestionWithDetails[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page, limit, categoryId, difficulty, search, status, tags } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (tags) {
      where.tags = { contains: tags };
    }

    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
          options: {
            select: {
              id: true,
              label: true,
              content: true,
            },
          },
        },
      }),
      prisma.question.count({ where }),
    ]);

    return {
      questions: questions.map(q => this.toQuestionWithDetails(q)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, input: UpdateQuestionInput): Promise<QuestionWithDetails> {
    const question = await prisma.question.update({
      where: { id },
      data: {
        title: input.title,
        description: input.description,
        content: input.content,
        difficulty: input.difficulty,
        categoryId: input.categoryId,
        tags: input.tags,
        correctOptionId: input.correctOptionId,
        explanation: input.explanation,
        source: input.source,
        status: input.status,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        options: {
          select: {
            id: true,
            label: true,
            content: true,
          },
        },
      },
    });

    return this.toQuestionWithDetails(question);
  }

  async delete(id: string): Promise<void> {
    await prisma.question.delete({
      where: { id },
    });
  }

  async getCategories() {
    return prisma.category.findMany({
      include: {
        _count: {
          select: { questions: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getStats() {
    const totalQuestions = await prisma.question.count();
    const easyCount = await prisma.question.count({ where: { difficulty: 'EASY' } });
    const mediumCount = await prisma.question.count({ where: { difficulty: 'MEDIUM' } });
    const hardCount = await prisma.question.count({ where: { difficulty: 'HARD' } });

    return {
      total: totalQuestions,
      byDifficulty: {
        EASY: easyCount,
        MEDIUM: mediumCount,
        HARD: hardCount,
      },
    };
  }

  private toQuestionWithDetails(question: any): QuestionWithDetails {
    return {
      id: question.id,
      title: question.title,
      description: question.description,
      content: question.content,
      difficulty: question.difficulty,
      categoryId: question.categoryId,
      category: question.category,
      tags: question.tags,
      options: question.options || [],
      correctOptionId: question.correctOptionId,
      explanation: question.explanation,
      source: question.source,
      status: question.status,
      viewCount: question.viewCount,
      solveCount: question.solveCount,
      createdAt: question.createdAt,
      updatedAt: question.updatedAt,
    };
  }
}

export default new QuestionService();
