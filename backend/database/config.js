require('dotenv').config();

module.exports = {
  development: {
    username: process.env.DB_USERNAME || 'app',
    password: process.env.DB_PASSWORD || '!ChangeMe!',
    database: process.env.DB_DATABASE || 'app',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    dialect: 'postgres',
  },
  test: {
    username: process.env.DB_USERNAME || 'app',
    password: process.env.DB_PASSWORD || '!ChangeMe!',
    database: process.env.DB_DATABASE_TEST || 'app_test',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    dialect: 'postgres',
  },
  production: {
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    dialect: 'postgres',
  },
};
