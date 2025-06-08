const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const dotenv = require('dotenv')
const routes = require('./routes')
const { error_handler } = require('./middlewares/error_handler')

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(helmet())
app.use(morgan('dev'))
app.use(express.json())

// API prefix
app.use('/api', routes)

// Global error handler
app.use(error_handler)

// Run server
const PORT = process.env.PORT || 3003
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})
