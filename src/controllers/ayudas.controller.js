import * as service from '../services/ayudas.service.js';
import FormData from 'form-data';
import fetch from 'node-fetch';
import { BadRequestError } from '../utils/httpErrors.js';
import { logError } from '../utils/logger.js';

export async function list(req, res, next) {
  try {
    const ayudas = await service.getAyudasByUser(req.user.sub);
    res.json(ayudas);
  } catch (error) {
    next(error);
  }
}

export async function detail(req, res, next) {
  try {
    const ayuda = await service.getAyudaById(
      req.user.sub,
      req.params.id
    );

    if (!ayuda) {
      return res.status(404).json({ message: 'Solicitud no encontrada' });
    }

    res.json(ayuda);
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const ayudaId = await service.createAyuda(req.user.sub, req.body);
    res.status(201).json({ id: ayudaId });
  } catch (error) {
    next(error);
  }
}

export async function uploadFile(req, res, next) {
  try {
    if (!req.file) {
      throw new BadRequestError('Archivo requerido');
    }

    const form = new FormData();
    form.append(
      'arc_soporte',
      req.file.buffer,
      req.file.originalname
    );

    const response = await fetch(
      process.env.LARAVEL_API_URL + '/mobile/prevision/file',
      {
        method: 'POST',
        headers: form.getHeaders(),
        body: form,
        timeout: 15000
      }
    );

    if (!response.ok) {
      const text = await response.text();

      logError(new Error('Laravel upload failed'), {
        status: response.status,
        response: text
      });

      throw new BadRequestError(
        'No se pudo subir el archivo. Intente nuevamente.'
      );
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    next(error);
  }
}
