import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import * as controller from '../controllers/reportes-eventos.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', controller.list);
router.get('/:id', controller.detail);
router.post('/', controller.create);
router.post('/file', upload.single('flyer_url'), controller.uploadFile);

export default router;
