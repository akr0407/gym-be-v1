const express = require('express')
const router = express.Router()
const { authenticate } = require('../middlewares/auth_middleware')
const auth_controller = require('../controllers/auth_controller')

router.post('/login', auth_controller.login)
router.post('/register', auth_controller.register)
router.get('/me', authenticate, auth_controller.me)

module.exports = router
