import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import * as controller from '../controllers/catalogs.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/nacionalidades', controller.nacionalidades);
router.get('/paises', controller.paises);
router.get('/ciudades/provincias', controller.provincias);
router.get('/ciudades/municipios/:provinciaId', controller.municipios);
router.get('/editoras', controller.editoras);
router.get('/motivos', controller.motivos);
router.get('/generos', controller.generos);

export default router;
