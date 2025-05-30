const express = require('express');
const router = express.Router();
const Controller = require('../controllers/voucher_controller');
const auth = require('../middlewares/auth_middleware');

router.get('/available', auth(['admin', 'staff']), Controller.available);
router.get('/', auth(['admin', 'staff']), Controller.index);
router.get('/:uuid', auth(['admin', 'staff']), Controller.show);
router.post('/', auth(['admin', 'staff']), Controller.create);
router.put('/:uuid', auth(['admin', 'staff']), Controller.update);
router.delete('/:uuid', auth(['admin', 'staff']), Controller.destroy);

module.exports = router;
