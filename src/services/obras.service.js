import { db } from '../config/db.js';

export async function getObrasByUser(userId) {
  const [rows] = await db.query(`
    SELECT 
      o.id,
      o.titulo,
      o.genero,
      o.duracion,
      o.fejecucion AS fechaPublicacion,
      o.estadoobra_id AS estado,
      eo.nombre AS estado_nombre
    FROM obras o
    JOIN estadoobras eo ON eo.id = o.estadoobra_id
    WHERE o.user_id = ?
      AND o.active = 1
    ORDER BY o.created_at DESC
  `, [userId]);

  return rows;
}

export async function getObraById(userId, obraId) {
  const [[obra]] = await db.query(`
    SELECT 
      o.*,
      eo.nombre AS estado_nombre,
      e.id AS editora_id,
      e.nombre AS editora_nombre
    FROM obras o
    JOIN estadoobras eo ON eo.id = o.estadoobra_id
    LEFT JOIN editoras e ON e.id = o.editora_id
    WHERE o.id = ?
      AND o.user_id = ?
      AND o.active = 1
    LIMIT 1
  `, [obraId, userId]);

  if (!obra) return null;

  const [colaboradores] = await db.query(`
    SELECT
    *
    FROM colaboradores
    WHERE obra_id = ?
      AND active = 1
  `, [obraId]);  

  obra.colaboradores = colaboradores;

  const [historial] = await db.query(`
    SELECT 
      oc.created_at AS fecha,
      oc.comentario,
      oc.titulo,
      oc.estado_id AS estado,
      eo.nombre AS estado_nombre
    FROM obracambios oc
    JOIN estadoobras eo ON eo.id = oc.estado_id
    WHERE oc.obra_id = ?
    ORDER BY oc.created_at DESC
  `, [obraId]);

  obra.historial = historial;

  return obra;
}

export async function createObra(userId, data) {
  const {
    titulo,
    titulos,
    genero,
    genero_otro_descripcion,
    duracion,
    fejecucion,
    lpublico,
    nocatalogo,
    interpretes,
    comentario,
    editora_id,
    editora_otra_descripcion,
    colaboradores,
    usa_ia,
    uso_ia,
    porcentaje_ia
  } = data;

  const lpublicacion = normalizeLugarPublicacion(data.lpublico);

  const [result] = await db.query(`
    INSERT INTO obras (
      user_id,
      titulo,
      titulos,
      genero,
      genero_otro_descripcion,
      duracion,
      fejecucion,
      lpublico,
      nocatalogo,
      interpretes,
      comentario,
      editora_id,
      editora_otra_descripcion,
      usa_ia,
      uso_ia,
      porcentaje_ia,    
      estadoobra_id,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NOW(), NOW())
  `, [
    userId,
    titulo,
    titulos,
    genero,
    genero_otro_descripcion,
    duracion,
    fejecucion,
    lpublico,
    nocatalogo,
    interpretes,
    comentario,
    editora_id,
    editora_otra_descripcion,
    usa_ia,
    uso_ia,
    porcentaje_ia
  ]);

  // Insertar colaboradores si los hay
  if (Array.isArray(colaboradores)) {
    for (const c of colaboradores) {
      await db.query(`
        INSERT INTO colaboradores (
          obra_id,
          num_socio,
          nom_com,
          profesion,
          dereje,
          dermeca,
          created_at,
          updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, [
        [result.insertId],
        c.num_socio,
        c.nom_com,
        c.profesion,
        c.dereje,
        c.dermeca
      ]);
    }
  }

  // Insertar historial inicial
  await db.query(`
    INSERT INTO obracambios (
      titulo,
      obra_id,
      comentario,
      estado_id,
      created_at
    ) VALUES (
      'Aviso de creación de Obra',
      ?,
      'Gracias por registrar su obra!, En estos momentos su obra esta siendo revisada por uno de nuestros administradores.',
      1,
      NOW()
    )
  `, [result.insertId]);

  return result.insertId;
}

export async function updateObra(userId, obraId, data) {
  const lpublico = normalizeLugarPublicacion(data.lpublico);
  const [result] = await db.query(`
    UPDATE obras SET
      titulo = ?,
      genero = ?,
      duracion = ?,
      fejecucion = ?,
      lpublico = ?,
      interpretes = ?,
      nocatalogo = ?,
      comentario = ?,
      usa_ia ?? null,
      uso_ia ?? null,
      porcentaje_ia ?? null,    
      updated_at = NOW()
    WHERE id = ?
      AND user_id = ?
  `, [
    data.titulo,
    data.genero,
    data.duracion,
    data.fechaPublicacion,
    lpublico,
    data.interpretes,
    data.catalogo,
    data.comentario,
    data.usao_ia,
    data.uso_ia,
    data.porcentaje_ia,
    obraId,
    userId
  ]);

  await db.query(
    'UPDATE colaboradores SET active = 0 WHERE obra_id = ?',
    [obraId]
  );

  // Insertar colaboradores si los hay
  if (Array.isArray(data.colaboradores)) {
    for (const c of data.colaboradores) {
      await db.query(`
        INSERT INTO colaboradores (
          obra_id,
          num_socio,
          nom_com,
          profesion,
          dereje,
          dermeca,
          created_at
        ) VALUES (?, ?, ?, ?, ?, ?, NOW())
      `, [
        obraId,
        c.numSocio,
        c.nombre,
        c.profesion,
        c.ejecucion,
        c.mecanico
      ]);
    }
  }

  return result.affectedRows > 0;
}

function normalizeLugarPublicacion(value) {
  if (Array.isArray(value)) {
    return value.join(', ');
  }
  return value || null;
}