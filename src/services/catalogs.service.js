import { db } from '../config/db.js';

/** Nacionalidades */
export async function getNacionalidades() {
  const [rows] = await db.query(
    'SELECT id, nombre FROM nacionalidades ORDER BY nombre'
  );
  return rows;
}

/** Países */
export async function getPaises() {
  const [rows] = await db.query(
    'SELECT id, iso, nombre FROM paises ORDER BY nombre'
  );
  return rows;
}

/** Provincias RD (parent = 0) */
export async function getProvincias() {
  const [rows] = await db.query(
    'SELECT id, nombre FROM ciudades WHERE parent = 0 ORDER BY nombre'
  );
  return rows;
}

/** Municipios por provincia */
export async function getMunicipiosByProvincia(provinciaId) {
  const [rows] = await db.query(
    'SELECT id, nombre FROM ciudades WHERE parent = ? ORDER BY nombre',
    [provinciaId]
  );
  return rows;
}

/** Editoras */
export async function getEditoras() {
  const [rows] = await db.query(
    'SELECT id, nombre FROM editoras where id >= 1 ORDER BY nombre'
  );
  return rows;
}

/** Motivos */
export async function getMotivos() {
  const [rows] = await db.query(
    'SELECT id, nombre FROM motivos ORDER BY nombre'
  );
  return rows;
}

/** Generos */
export async function getGeneros() {
  const [rows] = await db.query(
    'SELECT id, nombre FROM generos ORDER BY nombre'
  );
  return rows;
}