import app, { ensureDatabaseConnection } from './app.js';
import sequelize from './src/config/database.js';
import './src/models/relaciones.js';

async function main() {
  try {
    const init = process.argv[2];

    if (init) {
      await sequelize.sync({ force: true });
    } else {
      await sequelize.sync({ force: false });
    }

    console.log('Base de datos sincronizada!');

    const PORT = process.env.PORT || 3005;

    app.listen(PORT, () => {
      console.log('Aplicación ejecutándose en el puerto ' + PORT);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
  }
}

if (process.env.VERCEL) {
  ensureDatabaseConnection().catch((error) => {
    console.error('Error inicializando conexión en Vercel:', error);
  });
} else {
  main();
}

export default app;
