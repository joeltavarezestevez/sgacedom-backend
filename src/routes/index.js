import express from 'express';
import authRoutes from './auth.routes.js';
import ayudasRoutes from './ayudas.routes.js';
import catalogsRoutes from './catalogs.routes.js';
import obrasRoutes from './obras.routes.js';
import usersRoutes from './users.routes.js';
import repartosRoutes from './repartos.routes.js';
import reclamacionesRoutes from './reclamaciones.routes.js';
import reportesEventosRoutes from './reportes-eventos.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/ayudas', ayudasRoutes);
router.use('/catalogs', catalogsRoutes);
router.use('/obras', obrasRoutes);
router.use('/users', usersRoutes);
router.use('/repartos', repartosRoutes);
router.use('/reclamaciones', reclamacionesRoutes);
router.use('/reportes-eventos', reportesEventosRoutes);

export default router;