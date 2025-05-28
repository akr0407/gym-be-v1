const express = require('express');
const router = express.Router();
const InstructorController = require('../controllers/instructor_controller');
const auth = require('../middlewares/auth_middleware');

router.get('/', auth(['admin', 'staff']), InstructorController.index);
router.get('/:uuid', auth(['admin', 'staff']), InstructorController.show);
router.post('/', auth(['admin', 'staff']), InstructorController.create);
router.put('/:uuid', auth(['admin', 'staff']), InstructorController.update);
router.delete('/:uuid', auth(['admin', 'staff']), InstructorController.destroy);
router.get('/me', auth(['instructor']), InstructorController.me);
router.put('/:uuid/map-user', auth(['admin', 'staff']), InstructorController.map_user);


module.exports = router;
