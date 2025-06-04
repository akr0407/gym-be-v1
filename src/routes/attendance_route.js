const express = require('express');
const router = express.Router();
const controller = require('../controllers/attendance_controller');
const auth = require('../middlewares/auth_middleware');

// === Staff/Admin ===
router.get('/', auth(['admin', 'staff']), controller.all);
router.post('/', auth(['admin', 'staff']), controller.create);
router.get('/member/:member_uuid', auth(['admin', 'staff']), controller.byMember);
router.post('/validate', auth(['admin', 'staff']), controller.validateMemberQR);

// === Member ===
router.get('/qr', auth(['member']), controller.generateQR);
router.get('/me', auth(['member']), controller.myHistory);

module.exports = router;
