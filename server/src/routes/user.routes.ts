import { Router, Request, Response, NextFunction } from 'express';
import passport from 'passport';
import userService from '../services/user.service.js';

const router = Router();

// All routes require authentication
router.use(passport.authenticate('jwt', { session: false }));

// Get user progress
router.get('/progress', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { questionId } = req.query;
    const progress = await userService.getUserProgress(
      req.user!.id,
      questionId as string | undefined
    );
    res.json({
      success: true,
      data: progress,
    });
  } catch (error: any) {
    next(error);
  }
});

// Get user stats
router.get('/stats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await userService.getUserStats(req.user!.id);
    res.json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    next(error);
  }
});

// Get wrong questions (错题本)
router.get('/wrong-questions', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const questions = await userService.getWrongQuestions(req.user!.id);
    res.json({
      success: true,
      data: questions,
    });
  } catch (error: any) {
    next(error);
  }
});

export default router;
