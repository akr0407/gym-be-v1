const router = require('express').Router();

// Controllers
const general = require('../controllers/general_settings_controller');
const notif = require('../controllers/notifications_controller');
const pay = require('../controllers/payments_controller');
const print = require('../controllers/printers_controller');

// General Settings
router.get('/general', general.index);
router.get('/general/:id', general.show);
router.post('/general', general.create);
router.put('/general/:id', general.update);
router.delete('/general/:id', general.destroy);

// Notifications
router.get('/notifications', notif.index);
router.get('/notifications/:id', notif.show);
router.post('/notifications', notif.create);
router.put('/notifications/:id', notif.update);
router.delete('/notifications/:id', notif.destroy);

// Payments
router.get('/payments', pay.index);
router.get('/payments/:id', pay.show);
router.post('/payments', pay.create);
router.put('/payments/:id', pay.update);
router.delete('/payments/:id', pay.destroy);

// Printers
router.get('/printers', print.index);
router.get('/printers/:id', print.show);
router.get('/printers/type/:type', print.getByType);
router.post('/printers', print.create);
router.put('/printers/:id', print.update);
router.delete('/printers/:id', print.destroy);

module.exports = router;
