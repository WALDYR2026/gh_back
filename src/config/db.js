const mysql = require('mysql2/promise');

const config = {
  host: process.env.DB_HOST || 'mysql',
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || 'instituto',
  user: process.env.DB_USER || 'app_user',
  password: process.env.DB_PASSWORD || 'app_password_123',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true
};

console.log('Configuración de conexión MySQL:', {
  host: config.host,
  port: config.port,
  database: config.database,
  user: config.user
});

const pool = mysql.createPool(config);

async function verificarConexion() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    const [rows] = await connection.query('SELECT DATABASE() AS bd, NOW() AS fecha');
    console.log('MySQL conectado:', rows[0]);
  } finally {
    connection.release();
  }
}

module.exports = { pool, verificarConexion };
