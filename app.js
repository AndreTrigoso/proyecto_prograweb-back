import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';

import sequelize from './src/config/database.js';
import './src/models/relaciones.js';

import usuariosRouter from './src/routes/usuarios.routes.js';
import localesRouter from './src/routes/locales.routes.js';
import categoriasRouter from './src/routes/categorias.routes.js';
import productosRouter from './src/routes/productos.routes.js';
import pedidosRouter from './src/routes/pedidos.routes.js';
import valoracionesRouter from './src/routes/valoraciones.routes.js';

const app = express();
app.use(bodyParser.json({ limit: '5mb' }));
app.use(cors());

let dbConnected = false;

export async function ensureDatabaseConnection() {
  if (!dbConnected) {
    try {
      await sequelize.authenticate();
      console.log('Conexión a BD establecida correctamente!');
      dbConnected = true;
    } catch (error) {
      console.error('Error conectando a la base de datos:', error);
      throw error;
    }
  }
}

if (process.env.VERCEL) {
  app.use(async (req, res, next) => {
    try {
      await ensureDatabaseConnection();
      next();
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Error de conexión con la base de datos.' });
    }
  });
}

app.get('/', (req, res) => {
  return res.status(200).json({ message: 'HEALTHY', code: 200 });
});

app.use('/usuarios', usuariosRouter);
app.use('/locales', localesRouter);
app.use('/categorias', categoriasRouter);
app.use('/productos', productosRouter);
app.use('/pedidos', pedidosRouter);
app.use('/valoraciones', valoracionesRouter);

export default app;
