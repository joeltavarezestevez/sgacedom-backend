import * as service from '../services/catalogs.service.js';

export async function nacionalidades(req, res, next) {
  try {
    const data = await service.getNacionalidades();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function paises(req, res, next) {
  try {
    const data = await service.getPaises();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function provincias(req, res, next) {
  try {
    const data = await service.getProvincias();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function municipios(req, res, next) {
  try {
    const { provinciaId } = req.params;
    const data = await service.getMunicipiosByProvincia(provinciaId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function editoras(req, res, next) {
  try {
    const data = await service.getEditoras();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function motivos(req, res, next) {
  try {
    const data = await service.getMotivos();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function generos(req, res, next) {
  try {
    const data = await service.getGeneros();
    res.json(data);
  } catch (err) {
    next(err);
  }
}
