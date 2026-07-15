require('dotenv').config();
const app = require('./app');
const { verificarConexion } = require('./config/db');

const PORT = Number(process.env.PORT || 3000);

async function esperarMySQL() {
  const max = 20;
  for (let i = 1; i <= max; i += 1) {
    try {
      await verificarConexion();
      return;
    } catch (error) {
      console.log(`Esperando MySQL: intento ${i}/${max} - ${error.code || error.message}`);
      if (i === max) throw error;
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
}

(async () => {
  try {
    await esperarMySQL();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Backend: http://localhost:${PORT}`);
      console.log(`MySQL health: http://localhost:${PORT}/health/database`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el backend:', error);
    process.exit(1);
  }
})();
