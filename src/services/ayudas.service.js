import { db } from '../config/db.js';
import { sendMail } from '../utils/mailer.js';
import { ayudaEmailTemplate } from '../utils/ayudas.template.js'
import { logError } from '../utils/logger.js';

export async function getAyudasByUser(userId) {
  const [rows] = await db.query(`
    SELECT 
      p.*
    FROM pre_sociales p
    WHERE p.userid = ?
      AND p.activo = 1
    ORDER BY created_at DESC
  `, [userId]);

  return rows;
}

export async function getAyudaById(userId, id) {
  const [[ayuda]] = await db.query(`
    SELECT 
      p.*
    FROM pre_sociales p
    WHERE p.pre_socialid = ?
      AND p.userid = ?
      AND p.activo = 1
    LIMIT 1
  `, [id, userId]);

  if (!ayuda) return null;

  const [historial] = await db.query(`
    SELECT
      created_at AS fecha,
      cambios AS comentario,
      estado
    FROM pre_soc_estados
    WHERE pre_socialid = ?
    ORDER BY created_at DESC
  `, [id]);

  ayuda.historial = historial;
  return ayuda;
}

export async function getAyuda(userId, id) {
  const [[ayuda]] = await db.query(`
    SELECT 
      p.*,
      u.name, u.lastname
    FROM pre_sociales p
    INNER JOIN users u ON u.id = p.userid
    WHERE p.pre_socialid = ?
      AND p.userid = ?
      AND p.activo = 1
    LIMIT 1
  `, [id, userId]);

  return ayuda;
}

export async function createAyuda(userId, data) {
  let result;

  try {  
    const {
      tip_ayuda,
      desc_otros,
      motivo_ayuda,
      arc_soporte,
      coment_directiva
    } = data;

    [result] = await db.query(`
      INSERT INTO pre_sociales (
        f_solicitud,
        userid,
        tip_ayuda,
        desc_otros,
        motivo_ayuda,
        arc_soporte,
        coment_directiva
      ) VALUES (NOW(), ?, ?, ?, ?, ?, ?)
    `, [
      userId,
      tip_ayuda,
      desc_otros,
      motivo_ayuda,
      arc_soporte,
      coment_directiva
    ]);

    await db.query(`
      INSERT INTO pre_soc_estados (
        estado,
        userid,
        pre_socialid,
        cambios
      ) VALUES (
        1,
        ?,
        ?,
        'Se ha Creado una Solicitud de Ayuda'
      )
    `, [userId, result.insertId]);
  } catch (error) {    
    logError(error, {
      module: 'createAyuda',
      action: 'insertAyuda',
      userId
    });
    throw error; // ❌ error crítico → frontend sí debe saber
  }

  // ⬇️ Esto ya no es crítico
  try {
    const ayuda = await getAyuda(userId, result.insertId);
    if (ayuda) {
      trySendAyudaMail(ayuda);
    }
  } catch (error) {
    logError(error, {
      module: 'createAyuda',
      action: 'postInsertFlow',
      ayudaId: result.insertId
    });
  }

  return result.insertId;
}

async function trySendAyudaMail(ayuda) {
  try {  
    await sendMail({
      to: process.env.MAIL_AYUDAS_TO,
      subject: `📩 Nueva Solicitud de Ayuda #${ayuda.pre_socialid}`,
      html: ayudaEmailTemplate({
        id: ayuda.pre_socialid,
        nombre: ayuda.name,
        apellido: ayuda.lastname,
        tipoAyuda: ayuda.tip_ayuda,
        otroTipoAyuda: ayuda.desc_otros,
        motivo: ayuda.motivo_ayuda,
        comentarioDirectiva: ayuda.coment_directiva,
        archivos: [
          {
            name: 'Documento de Soporte',
            url: `https://app.sgacedom.org${ayuda.arc_soporte}`
          }
        ]
      })
    });
  } catch (error) {
    logError(error, {
      module: 'createAyuda',
      ayudaId: ayuda.id,
      action: 'sendMail'
    });
  }
}