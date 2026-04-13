import { Router, Request, Response, NextFunction } from 'express';
import passport from 'passport';
import authService, { AuthTokens, UserResponse } from '../services/auth.service.js';
import { registerSchema, loginSchema, updateUserSchema } from '../validators/index.js';

const router = Router();

// Extend Express.User type
declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      name: string | null;
      role: string;
      avatar: string | null;
    }
  }
}

// Register
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    const result = await authService.register(validatedData);
    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    if (error instanceof Error && error.message === 'Email already registered') {
      res.status(409).json({ success: false, message: error.message });
    } else if (error.constructor.name === 'ZodError') {
      res.status(400).json({ success: false, message: 'Validation error', errors: error });
    } else {
      next(error);
    }
  }
});

// Login
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const result = await authService.login(validatedData);
    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    if (error instanceof Error && error.message === 'Invalid credentials') {
      res.status(401).json({ success: false, message: error.message });
    } else if (error.constructor.name === 'ZodError') {
      res.status(400).json({ success: false, message: 'Validation error', errors: error });
    } else {
      next(error);
    }
  }
});

// Refresh token
router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token required' });
    }
    const tokens = await authService.refreshToken(refreshToken);
    res.json({
      success: true,
      data: tokens,
    });
  } catch (error: any) {
    res.status(401).json({ success: false, message: error.message });
  }
});

// Logout
router.post('/logout', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    await authService.logout(req.user!.id, refreshToken);
    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error: any) {
    next(error);
  }
});

// Get current user profile
router.get('/me', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.getUserProfile(req.user!.id);
    res.json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    if (error instanceof Error && error.message === 'User not found') {
      res.status(404).json({ success: false, message: error.message });
    } else {
      next(error);
    }
  }
});

// Update user profile
router.put('/me', passport.authenticate('jwt', { session: false }), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = updateUserSchema.parse(req.body);
    const user = await authService.updateUserProfile(req.user!.id, validatedData);
    res.json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    if (error.constructor.name === 'ZodError') {
      res.status(400).json({ success: false, message: 'Validation error', errors: error });
    } else {
      next(error);
    }
  }
});

export default router;
