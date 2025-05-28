const express = require('express');
const router = express.Router();
const Controller = require('../controllers/membership_type_controller');
const auth = require('../middlewares/auth_middleware');

router.get('/', auth(['admin', 'staff']), Controller.index);
router.get('/:uuid', auth(['admin', 'staff']), Controller.show);
router.post('/', auth(['admin']), Controller.create);
router.put('/:uuid', auth(['admin']), Controller.update);
router.delete('/:uuid', auth(['admin']), Controller.destroy);

module.exports = router;
