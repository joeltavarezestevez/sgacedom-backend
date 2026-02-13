import * as repartosService from '../services/repartos.service.js';

export async function list(req, res, next) {
  try {
    const repartos = await repartosService.getRepartosByUser(req.user.sub);
    res.json(repartos);
  } catch (err) {
    next(err);
  }
}

export async function detail(req, res, next) {
  try {
    const reparto = await repartosService.getRepartoById(
      req.user.sub,
      req.params.id
    );

    if (!reparto) {
      return res.status(404).json({ message: 'Reparto no encontrado' });
    }

    res.json(reparto);
  } catch (err) {
    next(err);
  }
}
