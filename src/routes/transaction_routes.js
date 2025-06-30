const express = require('express');
const router = express.Router();
const Controller = require('../controllers/transaction_controller');
const auth = require('../middlewares/auth_middleware');

router.get('/', auth(['admin', 'staff']), Controller.index);
router.post('/', auth(['admin', 'staff']), Controller.create);

router.get('/:uuid', auth(['admin', 'staff']), Controller.show);
router.post('/:uuid/refund', auth(['admin', 'staff']), Controller.refund);


module.exports = router;
