const { pool } = require('../config/db');

async function listarTodos() {
  const [rows] = await pool.query(
    `SELECT cod_alumno, nom_alumno, edad_alumno, correo_alumno, fecha_registro
     FROM ALUMNO ORDER BY cod_alumno`
  );
  return rows;
}

async function buscarPorCodigo(codigo) {
  const [rows] = await pool.execute(
    `SELECT cod_alumno, nom_alumno, edad_alumno, correo_alumno, fecha_registro
     FROM ALUMNO WHERE cod_alumno = ?`,
    [codigo]
  );
  return rows[0] || null;
}

async function crear(datos) {
  const [r] = await pool.execute(
    `INSERT INTO ALUMNO (nom_alumno, edad_alumno, correo_alumno)
     VALUES (?, ?, ?)`,
    [datos.nom_alumno, datos.edad_alumno, datos.correo_alumno || null]
  );
  return buscarPorCodigo(r.insertId);
}

async function actualizar(codigo, datos) {
  const [r] = await pool.execute(
    `UPDATE ALUMNO SET nom_alumno=?, edad_alumno=?, correo_alumno=?
     WHERE cod_alumno=?`,
    [datos.nom_alumno, datos.edad_alumno, datos.correo_alumno || null, codigo]
  );
  return r.affectedRows ? buscarPorCodigo(codigo) : null;
}

async function eliminar(codigo) {
  const [r] = await pool.execute(
    'DELETE FROM ALUMNO WHERE cod_alumno=?',
    [codigo]
  );
  return r.affectedRows > 0;
}

module.exports = { listarTodos, buscarPorCodigo, crear, actualizar, eliminar };
