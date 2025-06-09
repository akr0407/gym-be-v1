const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customer_controller');
const auth = require('../middlewares/auth_middleware');

// List & Search + Pagination
router.get('/', auth(['admin', 'staff']), CustomerController.index);
router.get('/available-members', auth(['admin', 'staff']), CustomerController.availableMembers);

// Detail
router.get('/:uuid', auth(['admin', 'staff']), CustomerController.show);
router.post('/', auth(['admin', 'staff']), CustomerController.create);
router.put('/:uuid', auth(['admin', 'staff']), CustomerController.update);
router.delete('/:uuid', auth(['admin', 'staff']), CustomerController.destroy);

module.exports = router;
