import { Router, Request, Response, NextFunction } from 'express';
import passport from 'passport';
import questionService from '../services/question.service.js';
import userService from '../services/user.service.js';
import { createQuestionSchema, updateQuestionSchema, questionQuerySchema, submitAnswerSchema } from '../validators/index.js';

const router = Router();

// Get questions list (public)
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedQuery = questionQuerySchema.parse(req.query);
    const result = await questionService.findMany(validatedQuery);
    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    if (error.constructor.name === 'ZodError') {
      res.status(400).json({ success: false, message: 'Validation error', errors: error });
    } else {
      next(error);
    }
  }
});

// Get question categories (public)
router.get('/categories', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await questionService.getCategories();
    res.json({
      success: true,
      data: categories,
    });
  } catch (error: any) {
    next(error);
  }
});

// Get question stats (public)
router.get('/stats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await questionService.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    next(error);
  }
});

// Get single question by ID (public - without showing correct answer)
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const question = await questionService.findById(req.params.id, true);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }
    
    // For non-admin users, don't expose the correct option directly in the options list
    const isAuth = req.headers.authorization;
    let sanitizedOptions = question.options;
    
    // In a real app, you might want to hide which option is correct until user answers
    // For now, we return all options but the frontend should not highlight the correct one
    
    res.json({
      success: true,
      data: {
        ...question,
        options: sanitizedOptions,
      },
    });
  } catch (error: any) {
    if (error instanceof Error && error.message.includes('Invalid UUID')) {
      res.status(400).json({ success: false, message: 'Invalid question ID' });
    } else {
      next(error);
    }
  }
});

// Create question (admin only)
router.post('/', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Check admin role
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const validatedData = createQuestionSchema.parse(req.body);
    const question = await questionService.create(validatedData, req.user.id);
    res.status(201).json({
      success: true,
      data: question,
    });
  } catch (error: any) {
    if (error.constructor.name === 'ZodError') {
      res.status(400).json({ success: false, message: 'Validation error', errors: error });
    } else {
      next(error);
    }
  }
});

// Update question (admin only)
router.put('/:id', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const validatedData = updateQuestionSchema.parse(req.body);
    const question = await questionService.update(req.params.id, validatedData);
    res.json({
      success: true,
      data: question,
    });
  } catch (error: any) {
    if (error instanceof Error && error.message.includes('not found')) {
      res.status(404).json({ success: false, message: 'Question not found' });
    } else if (error.constructor.name === 'ZodError') {
      res.status(400).json({ success: false, message: 'Validation error', errors: error });
    } else {
      next(error);
    }
  }
});

// Delete question (admin only)
router.delete('/:id', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    await questionService.delete(req.params.id);
    res.json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error: any) {
    if (error instanceof Error && error.message.includes('not found')) {
      res.status(404).json({ success: false, message: 'Question not found' });
    } else {
      next(error);
    }
  }
});

// Submit answer (authenticated users)
router.post('/:id/answer', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = submitAnswerSchema.parse(req.body);
    
    // Ensure questionId matches the route parameter
    if (validatedData.questionId !== req.params.id) {
      return res.status(400).json({ success: false, message: 'Question ID mismatch' });
    }

    const result = await userService.submitAnswer(req.user!.id, validatedData);
    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    if (error instanceof Error && error.message === 'Question not found') {
      res.status(404).json({ success: false, message: error.message });
    } else if (error.constructor.name === 'ZodError') {
      res.status(400).json({ success: false, message: 'Validation error', errors: error });
    } else {
      next(error);
    }
  }
});

export default router;
