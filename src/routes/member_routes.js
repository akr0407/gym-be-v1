const express = require('express');
const router = express.Router();
const MemberController = require('../controllers/member_controller');
const auth = require('../middlewares/auth_middleware');

router.get('/', auth(['admin', 'staff']), MemberController.index);
router.get('/:uuid', auth(['admin', 'staff']), MemberController.show);
router.post('/', auth(['admin', 'staff']), MemberController.create);
router.put('/:uuid', auth(['admin', 'staff']), MemberController.update);
router.delete('/:uuid', auth(['admin', 'staff']), MemberController.destroy);
router.get('/me', auth(['member']), MemberController.me);
router.put('/:uuid/map-user', auth(['admin', 'staff']), MemberController.map_user);
router.get('/unlinked', auth(['admin', 'staff']), MemberController.unlinked);

module.exports = router;
