const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rutas = require('./routes/alumnoRoutes');
const errorHandler = require('./middleware/errorHandler');
const { pool } = require('./config/db');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    application: 'API CRUD ALUMNO',
    endpoints: {
      health: 'GET /health',
      database: 'GET /health/database',
      listar: 'GET /api/alumnos',
      buscar: 'GET /api/alumnos/:codigo',
      crear: 'POST /api/alumnos',
      actualizar: 'PUT /api/alumnos/:codigo',
      eliminar: 'DELETE /api/alumnos/:codigo'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'UP', service: 'backend-alumnos' });
});

app.get('/health/database', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT DATABASE() AS database_name, @@hostname AS mysql_host, NOW() AS server_time'
    );
    res.json({ status: 'UP', mysql: rows[0] });
  } catch (error) {
    res.status(503).json({ status: 'DOWN', error: error.message });
  }
});

app.use('/api/alumnos', rutas);

app.use((req, res) => res.status(404).json({
  success: false,
  message: 'Ruta no encontrada.'
}));

app.use(errorHandler);

module.exports = app;
