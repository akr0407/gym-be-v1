const app = require('./app')                      // Import express app
const { sequelize } = require('./models')         // Koneksi database

const PORT = process.env.PORT || 3000

// Connect ke database & mulai server
sequelize.authenticate()
  .then(() => {
    console.log('Database connected')

    app.listen(PORT, () => {
      console.log(`Server running on ${PORT}`)
    })
  })
  .catch(err => {
    console.error('Database connection failed:', err.message)
  })
