import { db } from '../config/db.js';

export async function getRepartosByUser(userId) {
  const [rows] = await db.query(`
    SELECT
      r.id,
      r.idfecha_reparto,
      f.titulo,
      r.liquidacion,
      r.descuento,
      r.adicional,
      r.arch_cheque,
      r.comentario,
      r.fecha_reg,
      r.fecha_act
    FROM repartos r
    inner join fecha_repartos f on r.idfecha_reparto = f.id and f.activo = 1
    WHERE r.idver_usuario = ?
      AND r.activo = 1
    ORDER BY r.fecha_reg DESC
  `, [userId]);

  return rows;
}

export async function getRepartoById(userId, repartoId) {
  const [[row]] = await db.query(`
    SELECT
      r.id,
      r.idfecha_reparto,
      f.titulo,
      r.liquidacion,
      r.descuento,
      r.adicional,
      r.arch_cheque,
      r.comentario,
      r.fecha_reg,
      r.fecha_act
    FROM repartos r
    inner join fecha_repartos f on r.idfecha_reparto = f.id and f.activo = 1
    WHERE r.id = ?
      AND r.idver_usuario = ?
      AND r.activo = 1
    LIMIT 1
  `, [repartoId, userId]);

  return row || null;
}
