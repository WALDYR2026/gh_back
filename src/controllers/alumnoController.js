const model = require('../models/alumnoModel');

function validar(body) {
  const errores = [];
  if (!body.nom_alumno || typeof body.nom_alumno !== 'string' || !body.nom_alumno.trim()) {
    errores.push('nom_alumno es obligatorio.');
  }
  const edad = Number(body.edad_alumno);
  if (!Number.isInteger(edad) || edad < 1 || edad > 120) {
    errores.push('edad_alumno debe ser entero entre 1 y 120.');
  }
  if (body.correo_alumno && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.correo_alumno)) {
    errores.push('correo_alumno no es válido.');
  }
  return errores;
}

async function listar(req, res, next) {
  try {
    const data = await model.listarTodos();
    res.json({ success: true, count: data.length, data });
  } catch (e) { next(e); }
}

async function buscar(req, res, next) {
  try {
    const data = await model.buscarPorCodigo(req.params.codigo);
    if (!data) return res.status(404).json({ success: false, message: 'Alumno no encontrado.' });
    res.json({ success: true, data });
  } catch (e) { next(e); }
}

async function crear(req, res, next) {
  try {
    const errores = validar(req.body);
    if (errores.length) return res.status(400).json({ success: false, errors: errores });
    const data = await model.crear({
      nom_alumno: req.body.nom_alumno.trim(),
      edad_alumno: Number(req.body.edad_alumno),
      correo_alumno: req.body.correo_alumno?.trim() || null
    });
    res.status(201).json({ success: true, message: 'Alumno creado.', data });
  } catch (e) { next(e); }
}

async function actualizar(req, res, next) {
  try {
    const errores = validar(req.body);
    if (errores.length) return res.status(400).json({ success: false, errors: errores });
    const data = await model.actualizar(req.params.codigo, {
      nom_alumno: req.body.nom_alumno.trim(),
      edad_alumno: Number(req.body.edad_alumno),
      correo_alumno: req.body.correo_alumno?.trim() || null
    });
    if (!data) return res.status(404).json({ success: false, message: 'Alumno no encontrado.' });
    res.json({ success: true, message: 'Alumno actualizado.', data });
  } catch (e) { next(e); }
}

async function eliminar(req, res, next) {
  try {
    const ok = await model.eliminar(req.params.codigo);
    if (!ok) return res.status(404).json({ success: false, message: 'Alumno no encontrado.' });
    res.json({ success: true, message: 'Alumno eliminado.' });
  } catch (e) { next(e); }
}

module.exports = { listar, buscar, crear, actualizar, eliminar };
