import * as usersService from '../services/users.service.js';
import FormData from 'form-data';
import fetch from 'node-fetch';
import bcrypt from 'bcryptjs';

export async function changePassword(req, res, next) {
  try {
    const userId = req.user.sub;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'Datos incompletos' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Las contraseñas no coinciden' });
    }

    await usersService.updatePassword(userId, currentPassword, newPassword);

    res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req, res, next) {
  try {
    const userId = req.user.sub;

    const user = await usersService.getProfile(userId);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const userId = req.user.sub;
    const data = req.body;
    console.log(userId);
    console.log(data);
    const updatedUser = await usersService.updateProfile(userId, data);

    res.json(updatedUser);
  } catch (err) {
    next(err);
  }
}

/*export async function uploadPhoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Archivo requerido' });
    }

    const fotoUrl = `/storage/profile/${req.file.filename}`;

    await profileService.updatePhoto(req.user.sub, fotoUrl);

    res.json({ foto: fotoUrl });
  } catch (err) {
    next(err);
  }
}*/

export async function uploadPhoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Archivo requerido' });
    }

    const form = new FormData();
    const userId = req.user.sub;
    form.append('id', userId);

    form.append(
      'foto_perfil',
      req.file.buffer,
      {
        filename: req.file.originalname,
        contentType: req.file.mimetype
      }
    );

    const response = await fetch(
      `${process.env.LARAVEL_API_URL}/mobile/profile/photo`,
      {
        method: 'POST',
        headers: {
          ...form.getHeaders(),
          'Content-Length': form.getLengthSync()
        },
        body: form
      }
    );

    if (!response.ok) {
      const text = await response.text();
      console.error('Laravel error:', text);
      return res.status(502).json({ message: 'Error al subir foto al servidor' });
    }

    const data = await response.json();
    res.json(data);

  } catch (err) {
    next(err);
  }
}