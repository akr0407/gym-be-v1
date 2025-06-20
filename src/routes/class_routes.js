const express = require('express');
const router = express.Router();
const ClassController = require('../controllers/class_controller');
const auth = require('../middlewares/auth_middleware');

// === CLASS TEMPLATE ===
router.get('/templates', auth(['admin', 'staff']), ClassController.template_index);
router.get('/templates/:id', auth(['admin', 'staff']), ClassController.template_show);
router.post('/templates', auth(['admin', 'staff']), ClassController.template_create);
router.put('/templates/:id', auth(['admin', 'staff']), ClassController.template_update);
router.delete('/templates/:id', auth(['admin', 'staff']), ClassController.template_destroy);

// === CLASS PACKAGE ===
router.get('/packages', auth(['admin', 'staff']), ClassController.package_index);
router.get('/packages/:id', auth(['admin', 'staff']), ClassController.package_show);
router.post('/packages', auth(['admin', 'staff']), ClassController.package_create);
router.put('/packages/:id', auth(['admin', 'staff']), ClassController.package_update);
router.delete('/packages/:id', auth(['admin', 'staff']), ClassController.package_destroy);

// === CLASS SESSION ===
router.get('/sessions', auth(['admin', 'staff']), ClassController.session_index);
router.get('/sessions/:id', auth(['admin', 'staff', 'instructor']), ClassController.session_show);
router.post('/sessions', auth(['admin', 'staff']), ClassController.session_create);
router.put('/sessions/:id', auth(['admin', 'staff']), ClassController.session_update);
router.delete('/sessions/:id', auth(['admin', 'staff']), ClassController.session_destroy);

// === CLASS ACCESS CREDIT ===
router.get('/credits', auth(['admin', 'staff']), ClassController.credit_index);
router.get('/credits/:id', auth(['admin', 'staff', 'member']), ClassController.credit_show);
router.post('/credits', auth(['admin', 'staff']), ClassController.credit_create);
router.put('/credits/:id', auth(['admin', 'staff']), ClassController.credit_update);
router.delete('/credits/:id', auth(['admin', 'staff']), ClassController.credit_destroy);

// === CLASS BOOKING ===
router.get('/bookings', auth(['admin', 'staff']), ClassController.booking_index);
router.get('/bookings/:id', auth(['admin', 'staff', 'member']), ClassController.booking_show);
router.post('/bookings', auth(['admin', 'staff', 'member']), ClassController.booking_create);
router.put('/bookings/:id', auth(['admin', 'staff', 'instructor']), ClassController.booking_update);
router.delete('/bookings/:id', auth(['admin', 'staff']), ClassController.booking_destroy);

module.exports = router;
