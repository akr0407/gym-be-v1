const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const dotenv = require('dotenv')
const routes = require('./routes')
const { error_handler } = require('./middlewares/error_handler')
const runMembershipStatusJob = require('./jobs/membership_status_job');
const date_formatter = require('./middlewares/date_formatter_middleware')

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(helmet())
app.use(morgan('dev'))
app.use(express.json())
app.use(date_formatter);
// API prefix
app.use('/api', routes);

// Global error handler
app.use(error_handler)

// ⏰ Jalankan cron job
runMembershipStatusJob();

// Run server
const PORT = process.env.PORT || 3003
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})
