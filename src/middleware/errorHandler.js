module.exports = function errorHandler(error, req, res, next) {
  console.error('ERROR:', error.code, error.message);

  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'El correo ya está registrado.'
    });
  }

  if (error.code === 'ECONNREFUSED') {
    return res.status(503).json({
      success: false,
      message: 'No se pudo conectar con MySQL.'
    });
  }

  res.status(500).json({
    success: false,
    message: 'Error interno del servidor.'
  });
};
