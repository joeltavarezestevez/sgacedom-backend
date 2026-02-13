import { db } from '../config/db.js';
import { sendMail } from '../utils/mailer.js';
import { reclamacionEmailTemplate } from '../utils/reclamaciones.template.js'
import { logError } from '../utils/logger.js';

export async function getReclamacionesByUser(userId) {
  const [rows] = await db.query(`
    SELECT 
      r.*,
      m.nombre AS motivo_nombre
    FROM reclamaciones r
    LEFT JOIN motivos m ON m.id = r.motivos_id
    WHERE r.user_id = ?
      AND r.active = 1
    ORDER BY r.created_at DESC
  `, [userId]);

  return rows;
}

export async function getReclamacionById(userId, id) {
  const [[reclamacion]] = await db.query(`
    SELECT 
      r.*,
      m.nombre AS motivo_nombre
    FROM reclamaciones r
    LEFT JOIN motivos m ON m.id = r.motivos_id
    WHERE r.id = ?
      AND r.user_id = ?
      AND r.active = 1
    LIMIT 1
  `, [id, userId]);

  if (!reclamacion) return null;

  const [historial] = await db.query(`
    SELECT
      created_at AS fecha,
      titulo AS tipo,
      mensaje AS comentario,
      estado_id AS estado
    FROM reclamacionresps
    WHERE reclamacion_id = ?
      AND active = 1
    ORDER BY created_at DESC
  `, [id]);

  reclamacion.historial = historial;
  return reclamacion;
}

export async function getReclamacion(userId, id) {
  const [[reclamacion]] = await db.query(`
    SELECT 
      r.*,
      m.nombre AS motivo_nombre,
      u.name, u.lastname
    FROM reclamaciones r
    LEFT JOIN motivos m ON m.id = r.motivos_id
    INNER JOIN users u ON u.id = r.user_id
    WHERE r.id = ?
      AND r.user_id = ?
      AND r.active = 1
    LIMIT 1
  `, [id, userId]);

  return reclamacion;
}

export async function createReclamacion(userId, data) {
  let result;

  try {    
    const {
      titulos,
      motivos_id,
      mensaje,
      cd,
      cassette,
      video,
      otros
    } = data;

    [result] = await db.query(`
      INSERT INTO reclamaciones (
        user_id,
        titulos,
        motivos_id,
        cd,
        cassette,
        video,
        otros,
        mensaje,
        estado,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NOW(), NOW())
    `, [
      userId,
      titulos,
      motivos_id,
      cd,
      cassette,
      video,
      otros,
      mensaje
    ]);

    await db.query(`
      INSERT INTO reclamacionresps (
        titulo,
        mensaje,
        estado_id,
        user_id,
        reclamacion_id,
        created_at,
        updated_at
      ) VALUES (
        'Nueva Reclamacion',
        'Se ha Creado una Reclamacion',
        1,
        ?,
        ?,
        NOW(),
        NOW()
      )
    `, [userId, result.insertId]);
  } catch (error) {    
    logError(error, {
      module: 'createReclamacion',
      action: 'insertReclamacion',
      userId
    });
    throw error; // ❌ error crítico → frontend sí debe saber
  }

  // ⬇️ Esto ya no es crítico
  try {
    const reclamacion = await getReclamacion(userId, result.insertId);
    if (reclamacion) {
      trySendReclamacionMail(reclamacion);
    }
  } catch (error) {
    logError(error, {
      module: 'createReclamacion',
      action: 'postInsertFlow',
      reclamacionId: result.insertId
    });
  }

  return result.insertId;
}

async function trySendReclamacionMail(reclamacion) {
  try {  
    await sendMail({
      to: process.env.MAIL_RECLAMACIONES_TO,
      subject: `📩 Nueva Reclamación #${reclamacion.id}`,
      html: reclamacionEmailTemplate({
        id: reclamacion.id,
        nombre: reclamacion.name,
        apellido: reclamacion.lastname,
        motivo: reclamacion.motivo_nombre,
        titulos: reclamacion.titulos,
        mensaje: reclamacion.mensaje
      })
    });
  } catch (error) {
    logError(error, {
      module: 'createReclamacion',
      reclamacionId: reclamacion.id,
      action: 'sendMail'
    });
  }
}
