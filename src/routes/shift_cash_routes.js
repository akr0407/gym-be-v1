const express = require('express');
const router = express.Router();
const ShiftCashController = require('../controllers/shift_cash_controller');
const auth = require('../middlewares/auth_middleware');

// GET semua shift
router.get('/', auth(['admin', 'staff']), ShiftCashController.list);

// POST buka shift
router.post('/open', auth(['admin', 'staff']), ShiftCashController.openShift);

// POST tutup shift
router.post('/close', auth(['admin', 'staff']), ShiftCashController.closeShift);

module.exports = router;
