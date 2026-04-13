import prisma from '../config/database.js';
import type { SubmitAnswerInput } from '../validators/index.js';

export interface AnswerResult {
  isCorrect: boolean;
  correctOptionId: string;
  explanation: string | null;
  progress: UserProgressResult;
}

export interface UserProgressResult {
  status: string;
  attempts: number;
  lastAttemptAt: Date | null;
}

export interface UserStats {
  totalAnswered: number;
  correctAnswers: number;
  wrongAnswers: number;
  accuracy: number;
  questionsCompleted: number;
  questionsInProgress: number;
  totalTimeSpent: number;
}

export interface WrongQuestion {
  id: string;
  title: string;
  difficulty: string;
  category: {
    name: string;
  };
  lastAnsweredAt: Date;
  timesWrong: number;
}

class UserService {
  async submitAnswer(userId: string, input: SubmitAnswerInput): Promise<AnswerResult> {
    const { questionId, optionId, timeSpent } = input;

    // Get question to check correct answer
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      select: {
        correctOptionId: true,
        explanation: true,
        options: {
          where: { id: optionId },
          select: { isCorrect: true },
        },
      },
    });

    if (!question) {
      throw new Error('Question not found');
    }

    const isCorrect = question.options[0]?.isCorrect || false;

    // Create answer record
    await prisma.answer.create({
      data: {
        userId,
        questionId,
        optionId,
        isCorrect,
        timeSpent,
      },
    });

    // Update or create user progress
    let progress = await prisma.userProgress.findUnique({
      where: {
        userId_questionId: {
          userId,
          questionId,
        },
      },
    });

    if (progress) {
      progress = await prisma.userProgress.update({
        where: { id: progress.id },
        data: {
          status: isCorrect ? 'COMPLETED' : 'IN_PROGRESS',
          attempts: { increment: 1 },
          lastAttemptAt: new Date(),
        },
      });
    } else {
      progress = await prisma.userProgress.create({
        data: {
          userId,
          questionId,
          status: isCorrect ? 'COMPLETED' : 'IN_PROGRESS',
          attempts: 1,
          lastAttemptAt: new Date(),
        },
      });
    }

    // Increment solve count if correct
    if (isCorrect) {
      await prisma.question.update({
        where: { id: questionId },
        data: { solveCount: { increment: 1 } },
      }).catch(() => {}); // Ignore errors for optional update
    }

    return {
      isCorrect,
      correctOptionId: question.correctOptionId,
      explanation: question.explanation,
      progress: {
        status: progress.status,
        attempts: progress.attempts,
        lastAttemptAt: progress.lastAttemptAt,
      },
    };
  }

  async getUserProgress(userId: string, questionId?: string) {
    if (questionId) {
      const progress = await prisma.userProgress.findUnique({
        where: {
          userId_questionId: {
            userId,
            questionId,
          },
        },
      });
      return progress;
    }

    return prisma.userProgress.findMany({
      where: { userId },
      include: {
        question: {
          select: {
            id: true,
            title: true,
            difficulty: true,
            category: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getUserStats(userId: string): Promise<UserStats> {
    const [answers, progress] = await Promise.all([
      prisma.answer.findMany({
        where: { userId },
        select: {
          isCorrect: true,
          timeSpent: true,
        },
      }),
      prisma.userProgress.findMany({
        where: { userId },
        select: {
          status: true,
        },
      }),
    ]);

    const totalAnswered = answers.length;
    const correctAnswers = answers.filter(a => a.isCorrect).length;
    const wrongAnswers = totalAnswered - correctAnswers;
    const accuracy = totalAnswered > 0 ? Math.round((correctAnswers / totalAnswered) * 100) : 0;
    const questionsCompleted = progress.filter(p => p.status === 'COMPLETED').length;
    const questionsInProgress = progress.filter(p => p.status === 'IN_PROGRESS').length;
    const totalTimeSpent = answers.reduce((sum, a) => sum + a.timeSpent, 0);

    return {
      totalAnswered,
      correctAnswers,
      wrongAnswers,
      accuracy,
      questionsCompleted,
      questionsInProgress,
      totalTimeSpent,
    };
  }

  async getWrongQuestions(userId: string): Promise<WrongQuestion[]> {
    // Get questions where user answered incorrectly
    const wrongAnswers = await prisma.answer.findMany({
      where: {
        userId,
        isCorrect: false,
      },
      select: {
        questionId: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Group by question and count wrong attempts
    const questionMap = new Map<string, { count: number; lastAnsweredAt: Date }>();
    
    for (const answer of wrongAnswers) {
      const existing = questionMap.get(answer.questionId);
      if (existing) {
        existing.count += 1;
        if (answer.createdAt > existing.lastAnsweredAt) {
          existing.lastAnsweredAt = answer.createdAt;
        }
      } else {
        questionMap.set(answer.questionId, {
          count: 1,
          lastAnsweredAt: answer.createdAt,
        });
      }
    }

    // Get question details
    const wrongQuestions: WrongQuestion[] = [];
    for (const [questionId, data] of questionMap) {
      const question = await prisma.question.findUnique({
        where: { id: questionId },
        select: {
          id: true,
          title: true,
          difficulty: true,
          category: {
            select: {
              name: true,
            },
          },
        },
      });

      if (question) {
        wrongQuestions.push({
          ...question,
          lastAnsweredAt: data.lastAnsweredAt,
          timesWrong: data.count,
        } as WrongQuestion);
      }
    }

    return wrongQuestions.sort((a, b) => b.lastAnsweredAt.getTime() - a.lastAnsweredAt.getTime());
  }
}

export default new UserService();
