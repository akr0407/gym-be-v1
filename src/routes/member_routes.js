const express = require('express')
const router = express.Router()
const ctrl = require('../controllers/member_controller')
const { authorize } = require('../middlewares/authorize')
const authenticate = require('../middlewares/authenticate')

router.use(authenticate)

router.patch('/:uuid/bind-user', authorize(['admin', 'staff']), ctrl.bindUser)

module.exports = router
