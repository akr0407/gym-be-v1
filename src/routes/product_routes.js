const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/product_controller');
const auth = require('../middlewares/auth_middleware');

// Semua hanya bisa diakses oleh admin dan staff
router.get('/', auth(['admin', 'staff']), ProductController.index);
router.get('/:uuid', auth(['admin', 'staff']), ProductController.show);
router.post('/', auth(['admin', 'staff']), ProductController.create);
router.put('/:uuid', auth(['admin', 'staff']), ProductController.update);
router.delete('/:uuid', auth(['admin', 'staff']), ProductController.destroy);

module.exports = router;
