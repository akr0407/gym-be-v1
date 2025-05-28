const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth_middleware');
const AuthController = require('../controllers/auth_controller');

router.post('/register', auth(['admin', 'staff']), AuthController.register);
router.post('/login', AuthController.login);
router.get('/me', auth(), AuthController.me);

module.exports = router;
