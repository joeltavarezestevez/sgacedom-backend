import * as service from '../services/reclamaciones.service.js';

export async function list(req, res, next) {
  try {
    const data = await service.getReclamacionesByUser(req.user.sub);
    res.json(data);
  } catch (e) {
    next(e);
  }
}

export async function detail(req, res, next) {
  try {
    const data = await service.getReclamacionById(
      req.user.sub,
      req.params.id
    );

    if (!data) {
      return res.status(404).json({ message: 'Reclamación no encontrada' });
    }

    res.json(data);
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const id = await service.createReclamacion(req.user.sub, req.body);
    res.status(201).json({ id });
  } catch (e) {
    next(e);
  }
}
