const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user_controller');
const auth = require('../middlewares/auth_middleware');

router.get('/roles', auth(['admin', 'staff']), UserController.getRoles);

router.get('/available', auth(['admin', 'staff']), UserController.indexAvailable);
router.get('/', auth(['admin', 'staff']), UserController.index);
router.get('/:uuid', auth(['admin', 'staff']), UserController.show);
router.post('/', auth(['admin', 'staff']), UserController.create);
router.put('/:uuid', auth(['admin', 'staff']), UserController.update);
router.delete('/:uuid', auth(['admin', 'staff']), UserController.destroy);

router.put('/:uuid/map-member', auth(['admin', 'staff']), UserController.map_member);
router.put('/:uuid/map-instructor', auth(['admin', 'staff']), UserController.map_instructor);




module.exports = router;
