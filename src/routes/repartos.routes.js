import express from 'express';
import * as controller from '../controllers/repartos.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', controller.list);
router.get('/:id', controller.detail);

export default router;
