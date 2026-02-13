import jwt from 'jsonwebtoken';
import { db } from '../config/db.js';
import { env } from '../config/env.js';
import { jwtConfig } from '../config/jwt.js';
import { comparePassword } from '../utils/password.js';

export async function login(numero_socio, password) {
  const socio = String(numero_socio).trim();

  const [rows] = await db.query(
    `SELECT *
     FROM users
     WHERE numero_socio = ?
    LIMIT 1`,
    [socio]
    );

  const user = rows[0];
  
  // Validaciones defensivas
  if (!user || user.activo !== 1 || !user.password) {
    return null;
  }

  const valid = await comparePassword(password, user.password);
  if (!valid) return null;

  const payload = {
    sub: user.id,
    numero_socio: user.numero_socio,
  };

  const accessToken = jwt.sign(payload, env.jwtSecret, {
    expiresIn: jwtConfig.accessExpiresIn,
  });

  const refreshToken = jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: jwtConfig.refreshExpiresIn,
  });

  const fotoUrl = user.foto
  ? `${env.publicAssetsUrl}${user.foto}`
  : null;

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      numero_socio: user.numero_socio,
      name: user.name,
      lastname: user.lastname,
      seudonimo: user.seudonimo,
      foto: user.foto
    },
  };

}
