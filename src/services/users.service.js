import { db } from '../config/db.js';
import { comparePassword } from '../utils/password.js';
import bcrypt from 'bcryptjs';

export async function getProfile(userId) {
  const [rows] = await db.query(
    `
    SELECT 
      *
    FROM users
    WHERE id = ?
    LIMIT 1
    `,
    [userId]
  );

  return rows[0];
}


export async function updateProfile(userId, data) {
  console.log(data);
  // Mapeo explícito Frontend → DB
  const allowedFields = {
    ipi: data.ipi || null,
    seudonimo: data.seudonimo,
    nom_conyuge: data.nom_conyuge || null,
    identdoc: data.identdoc,
    cedula: data.cedula || null,
    pasaporte: data.pasaporte || null,
    telefono: data.telefono,
    celular: data.celular,
    email: data.email,
    foto: data.foto,
    direccion: data.direccion,
    sector: data.sector,
    provincia: data.provincia,
    municipio: data.municipio,
    genero: data.genero,
    nacionalidad: data.nacionalidad,
    estado_civil: data.estado_civil,
    fec_nacimiento: data.fec_nacimiento || null,
    lug_nacimiento: data.lug_nacimiento || null,
    fech_fallecimiento: data.fech_fallecimiento || null,
    heredero: data.heredero === true ? 1 : data.heredero === false ? 2 : undefined,
    her_nom: data.heredero === true ? data.heredero_data.her_nom : null,
    her_tel: data.heredero === true ? data.heredero_data.her_tel : null,
    her_dir: data.heredero === true ? data.heredero_data.her_dir : null,
    otra_sociedad: data.otra_sociedad === true ? 1 : data.otra_sociedad === false ? 2 : undefined,    
    soc_nom: data.otra_sociedad === true ? data.sociedad_data.soc_nom : null,
    soc_ubi: data.otra_sociedad === true ? data.sociedad_data.soc_ubi : null
  };

  // Eliminar undefined (MUY IMPORTANTE)
  Object.keys(allowedFields).forEach(
    key => allowedFields[key] === undefined && delete allowedFields[key]
  );

  if (Object.keys(allowedFields).length === 0) {
    return getProfile(userId);
  }

  await db.query(
    'UPDATE users SET ? WHERE id = ?',
    [allowedFields, userId]
  );

  return getProfile(userId);
}

export async function verifyPassword(userId, plainPassword) {
  const [rows] = await db.query(
    'SELECT password FROM users WHERE id = ?',
    [userId]
  );

  if (!rows.length) return false;

  return bcrypt.compare(plainPassword, rows[0].password);
}

export async function updatePassword(userId, currentPassword, newPassword) {
  const [rows] = await db.query(
    'SELECT password FROM users WHERE id = ? LIMIT 1',
    [userId]
  );

  if (!rows.length) {
    throw { status: 404, message: 'Usuario no encontrado' };
  }

  const valid = await comparePassword(currentPassword, rows[0].password);
  if (!valid) {
    throw { status: 401, message: 'Contraseña actual incorrecta' };
  }

  const hashed = await bcrypt.hash(newPassword, 10);

  await db.query(
    'UPDATE users SET password = ? WHERE id = ?',
    [hashed, userId]
  );
}


