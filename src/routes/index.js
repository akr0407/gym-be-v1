const express = require('express')
const router = express.Router()

const auth_route = require('./auth_route')
const member_route = require('./member_routes')
const user_route = require('./user_routes')

// route auth
router.use('/auth', auth_route)

// route member
router.use('/members', member_route)

router.use('/users', user_route)

module.exports = router
