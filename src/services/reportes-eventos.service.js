import { db } from '../config/db.js';
import { sendMail } from '../utils/mailer.js';
import { eventoEmailTemplate } from '../utils/eventos.template.js'
import { logError } from '../utils/logger.js';

export async function getEventosByUser(userId) {
  const [rows] = await db.query(`
    SELECT 
      e.*,
    p.nombre as provincia,
    m.nombre as municipio
    FROM eventos e
    inner join ciudades p on e.provincia = p.id
    left join ciudades m on e.municipio = m.id
    WHERE e.userid = ?
      AND e.estado = 1
    ORDER BY e.created_at DESC
  `, [userId]);

  return rows;
}

export async function getEventoById(userId, id) {
  const [[evento]] = await db.query(`
    SELECT 
      e.*,
    u.name, u.lastname,
    p.nombre as provincia,
    m.nombre as municipio
    FROM eventos e
    INNER JOIN users u ON u.id = e.userid
    inner join ciudades p on e.provincia = p.id
    left join ciudades m on e.municipio = m.id
    WHERE e.id = ?
      AND e.userid = ?
      AND e.estado = 1
    LIMIT 1
  `, [id, userId]);

  if (!evento) return null;

  return evento;
}

export async function getEvento(userId, id) {
  const [[evento]] = await db.query(`
    SELECT 
      e.*,
    u.name, u.lastname,
    p.nombre as provincia,
    m.nombre as municipio
    FROM eventos e
    INNER JOIN users u ON u.id = e.userid
    inner join ciudades p on e.provincia = p.id
    left join ciudades m on e.municipio = m.id
    WHERE e.id = ?
      AND e.userid = ?
      AND e.estado = 1
    LIMIT 1
  `, [id, userId]);

  if (!evento) return null;

  return evento;
}

export async function createEvento(userId, data) {
  let result;

  try {
    const {
      nombre_evento,
      tipo_actividad,
      otro_tipo_actividad,
      interpretes,
      fecha,
      hora,
      lugar,
      provincia,
      municipio,
      latitud,
      longitud,
      enlace_ubicacion,
      observaciones,
      flyer_url
    } = data;

    [result] = await db.query(`
      INSERT INTO eventos (
        userid,
        nombre_evento,
        tipo_actividad,
        otro_tipo_actividad,
        interpretes,
        fecha,
        hora,
        lugar,
        provincia,
        municipio,
        latitud,
        longitud,
        enlace_ubicacion,
        observaciones,
        flyer_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      userId,
      nombre_evento,
      tipo_actividad,
      otro_tipo_actividad,
      interpretes,
      fecha,
      normalizeTime(hora),
      lugar,
      provincia,
      municipio,
      latitud,
      longitud,
      enlace_ubicacion,
      observaciones,
      flyer_url
    ]);

  } catch (error) {
    logError(error, {
      module: 'createEvento',
      action: 'insertEvento',
      userId
    });
    throw error; // ❌ error crítico → frontend sí debe saber
  }

  // ⬇️ Esto ya no es crítico
  try {
    const evento = await getEvento(userId, result.insertId);
    if (evento) {
      trySendEventoMail(evento);
    }
  } catch (error) {
    logError(error, {
      module: 'createEvento',
      action: 'postInsertFlow',
      eventoId: result.insertId
    });
  }

  return result.insertId;
}

async function trySendEventoMail(evento) {
  try {
    await sendMail({
      to: process.env.MAIL_EVENTOS_TO,
      subject: `📩 Nuevo Evento Reportado #${evento.id}`,
      html: eventoEmailTemplate({
        id: evento.id,
        nombreEvento: evento.nombre_evento,
        tipoActividad: evento.tipo_actividad,
        otroTipoActividad: evento.otro_tipo_actividad,
        lugar: evento.lugar,
        provincia: evento.provincia,
        municipio: evento.municipio,
        fecha: evento.fecha,
        hora: evento.hora,
        enlaceUbicacion: evento.enlace_ubicacion,
        observaciones: evento.observaciones,
        interpretes: evento.interpretes,
        nombre: evento.name,
        apellido: evento.lastname,
        archivos: evento.flyer_url
          ? [{
              name: 'Documento de Soporte',
              url: `https://app.sgacedom.org${evento.flyer_url}`
            }]
          : []
      })
    });

    await setNotificacionEnviada(evento.id);
  } catch (error) {
    logError(error, {
      module: 'createEvento',
      eventoId: evento.id,
      action: 'sendMail'
    });
  }
}

async function setNotificacionEnviada(eventoId) {
  const [result] = await db.query(`update eventos set notificacion_enviada = 1 where id = ?`, [eventoId]);
  return result;
}


function normalizeTime(value) {
  if (!value) return null;

  // Si viene como ISO: 2026-01-07T15:00:00
  if (value.includes('T')) {
    return value.split('T')[1].substring(0, 8); // HH:mm:ss
  }

  return value; // ya viene como HH:mm o HH:mm:ss
}