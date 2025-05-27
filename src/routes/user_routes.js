const express = require('express')
const router = express.Router()
const ctrl = require('../controllers/user_controller')
const authenticate = require('../middlewares/authenticate')
const { authorize } = require('../middlewares/authorize')


router.use(authenticate)

router.get('/unbound', authorize(['admin', 'staff']), ctrl.getUnboundUsers)

module.exports = router
