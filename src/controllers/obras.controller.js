import * as obrasService from '../services/obras.service.js';

export async function list(req, res, next) {
  try {
    const obras = await obrasService.getObrasByUser(req.user.sub);
    res.json(obras);
  } catch (e) {
    next(e);
  }
}

export async function detail(req, res, next) {
  try {
    const obra = await obrasService.getObraById(
      req.user.sub,
      req.params.id
    );

    if (!obra) {
      return res.status(404).json({ message: 'Obra no encontrada' });
    }

    res.json(obra);
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const id = await obrasService.createObra(req.user.sub, req.body);
    res.status(201).json({ id });
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const ok = await obrasService.updateObra(
      req.user.sub,
      req.params.id,
      req.body
    );

    if (!ok) {
      return res.status(404).json({ message: 'Obra no encontrada' });
    }

    res.json({ success: true });
  } catch (e) {
    next(e);
  }
}
