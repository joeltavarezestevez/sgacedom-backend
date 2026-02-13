import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import * as controller from '../controllers/users.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', controller.getProfile);
router.put('/', controller.updateProfile);
router.put('/password', controller.changePassword);
router.post( '/photo', upload.single('foto_perfil'), controller.uploadPhoto);

export default router;