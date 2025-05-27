const router = require('express').Router()

router.get('/', (req, res) => {
  res.json({ success: true, message: 'Gym API is running 🚀' })
})

module.exports = router
