const express = require('express');
const router = express.Router();
const Controller = require('../controllers/transaction_controller');
const auth = require('../middlewares/auth_middleware');

router.get('/', auth(['admin', 'staff']), Controller.index);
router.post('/', auth(['admin', 'staff']), Controller.create);

router.get('/:uuid', auth(['admin', 'staff']), Controller.show);


module.exports = router;
