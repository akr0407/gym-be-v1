const express = require('express');
const router = express.Router();
const TableController = require('../controllers/table_controller');
const auth = require('../middlewares/auth_middleware');

// Endpoint untuk Master Data Table, diamankan untuk admin dan staff
router.post('/', auth(['admin', 'staff']), TableController.create);
router.get('/', auth(['admin', 'staff']), TableController.index);
router.get('/:id', auth(['admin', 'staff']), TableController.show);
router.put('/:id', auth(['admin', 'staff']), TableController.update);
router.delete('/:id', auth(['admin', 'staff']), TableController.destroy);

module.exports = router;