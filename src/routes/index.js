const express = require('express')
const router = express.Router()

const auth_route = require('./auth_routes')
const member_route = require('./member_routes')
const user_route = require('./user_routes')
const instructor_routes = require('./instructor_routes');

// route auth
router.use('/auth', auth_route)
router.use('/users', user_route);
router.use('/members', member_route);
router.use('/instructors', instructor_routes);

module.exports = router
