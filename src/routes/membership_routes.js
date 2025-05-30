const express = require('express');
const router = express.Router();
const Controller = require('../controllers/membership_controller');
const auth = require('../middlewares/auth_middleware');

router.get('/active', auth(['admin', 'staff']), Controller.active);
router.get('/history/:member_uuid', auth(['admin', 'staff']), Controller.history);

module.exports = router;
