const express = require('express');
const router = express.Router();
const {
  listCommissions,
  approveCommission,
  rejectCommission,
  listClassCommissions,
  listMembershipCommissions
} = require('../controllers/commission_controller');
const auth = require('../middlewares/auth_middleware');

// GET /commissions?instructor_uuid=&status=&item_type=&page=&limit=
router.get('/', auth(['admin', 'staff']), listCommissions);
router.get('/class', auth(['admin', 'staff']), listClassCommissions);
router.get('/membership', auth(['admin', 'staff']), listMembershipCommissions);

// PUT /commissions/:id/approve
router.put('/:id/approve', auth(['admin', 'staff']), approveCommission);

// PUT /commissions/:id/reject
router.put('/:id/reject', auth(['admin', 'staff']), rejectCommission);

module.exports = router;
