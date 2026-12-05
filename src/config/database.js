import Sequelize from 'sequelize';
import pg from 'pg';

const hostname = 'localhost';
const username = 'postgres';
const password = '';
const database = 'cafeterias_ulima';
const port = 5432;
const dialect = 'postgres';

const url = process.env.DATABASE_URL || '';

const sequelize = url
  ? new Sequelize(url, {
      dialect: 'postgres',
      dialectModule: pg,
      dialectOptions: {
        ssl: { require: true, rejectUnauthorized: false }
      },
      pool: { max: 2 }
    })
  : new Sequelize(database, username, password, {
      host: hostname,
      port,
      dialect,
      dialectModule: pg
    });

export default sequelize;
