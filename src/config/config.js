require('dotenv').config()

module.exports = {
  development: {
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    timezone: '+08:00',
    dialectOptions: {
      connectTimeout: 15000 // 15 detik
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  test: {
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME + '_test',
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    timezone: '+08:00',
    dialectOptions: {
      connectTimeout: 15000
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 20000,
      idle: 5000
    }
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    timezone: '+08:00',
    dialectOptions: {
      connectTimeout: 20000 // Bisa lebih tinggi untuk prod
    },
    pool: {
      max: 15,
      min: 5,
      acquire: 40000,
      idle: 10000
    }
  }
}
