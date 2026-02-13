import * as service from '../services/reportes-eventos.service.js';
import FormData from 'form-data';
import fetch from 'node-fetch';
import { BadRequestError } from '../utils/httpErrors.js';
import { logError } from '../utils/logger.js';

export async function list(req, res, next) {
  try {
    const eventos = await service.getEventosByUser(req.user.sub);
    res.json(eventos);
  } catch (error) {
    next(error);
  }
}

export async function detail(req, res, next) {
  try {
    const evento = await service.getEventoById(
      req.user.sub,
      req.params.id
    );

    if (!evento) {
      return res.status(404).json({ message: 'Evento no encontrado' });
    }

    res.json(evento);
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const eventoId = await service.createEvento(req.user.sub, req.body);
    res.status(201).json({ id: eventoId });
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
      'flyer_url',
      req.file.buffer,
      req.file.originalname
    );

    const response = await fetch(
      `${process.env.LARAVEL_API_URL}/mobile/eventos/file`,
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
