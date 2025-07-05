const express = require('express')
const router = express.Router()

const auth_route = require('./auth_routes')
const member_route = require('./member_routes')
const user_route = require('./user_routes')
const instructor_routes = require('./instructor_routes');
const membership_type_routes = require('./membership_type_routes');
const transaction_routes = require('./transaction_routes')
const voucher_routes = require('./voucher_routes')
const membership_routes = require('./membership_routes')
const customer_routes = require('./customer_route')
const product_routes = require('./product_routes')
const attendance_routes = require('./attendance_route')
const settings_routes = require('./settings_routes')
const class_routes = require('./class_routes');
const finance_record_routes = require('./finance_record_routes')
const shift_cash_routes = require('./shift_cash_routes')
const commission_routes = require('./commission_routes')
const table_routes = require('./table_routes')
const dashboard_routes = require('./dashboard_routes')

// route auth
router.use('/auth', auth_route)
router.use('/users', user_route);
router.use('/members', member_route);
router.use('/instructors', instructor_routes);
router.use('/membership-types', membership_type_routes);
router.use('/transactions', transaction_routes)
router.use('/vouchers', voucher_routes)
router.use('/memberships', membership_routes);
router.use('/customers', customer_routes);
router.use('/products', product_routes);
router.use('/attendances', attendance_routes);
router.use('/settings', settings_routes);
router.use('/classes', class_routes);
router.use('/finance-records', finance_record_routes);
router.use('/shift-cash', shift_cash_routes);
router.use('/commissions', commission_routes);
router.use('/tables', table_routes)
router.use('/dashboard', dashboard_routes)

module.exports = router
