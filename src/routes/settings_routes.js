const router = require('express').Router();
const auth = require('../middlewares/auth_middleware');

// Controllers
const general = require('../controllers/general_settings_controller');
const notif = require('../controllers/notifications_controller');
const pay = require('../controllers/payments_controller');
const print = require('../controllers/printers_controller');
const finance = require('../controllers/finances_controller');

// General Settings
router.get('/general', auth(['admin']), general.index);
router.get('/general/:id', auth(['admin']), general.show);
router.post('/general', auth(['admin']), general.create);
router.put('/general/:id', auth(['admin']), general.update);
router.delete('/general/:id', auth(['admin']), general.destroy);

// Notifications
router.get('/notifications', auth(['admin']), notif.index);
router.get('/notifications/:id', auth(['admin']), notif.show);
router.post('/notifications', auth(['admin']), notif.create);
router.put('/notifications/:id', auth(['admin']), notif.update);
router.delete('/notifications/:id', auth(['admin']), notif.destroy);

// Payments
router.get('/payments', auth(['admin']), pay.index);
router.get('/payments/:id', auth(['admin']), pay.show);
router.post('/payments', auth(['admin']), pay.create);
router.put('/payments/:id', auth(['admin']), pay.update);
router.delete('/payments/:id', auth(['admin']), pay.destroy);

// Printers
router.get('/printers', auth(['admin']), print.index);
router.get('/printers/:id', auth(['admin']), print.show);
router.get('/printers/type/:type', auth(['admin']), print.getByType);
router.post('/printers', auth(['admin']), print.create);
router.put('/printers/:id', auth(['admin']), print.update);
router.delete('/printers/:id', auth(['admin']), print.destroy);

// Finance Settings
router.get('/finances', auth(['admin']), finance.index);
router.get('/finances/:id', auth(['admin']), finance.show);
router.post('/finances', auth(['admin']), finance.create);
router.put('/finances/:id', auth(['admin']), finance.update);
router.delete('/finances/:id', auth(['admin']), finance.destroy);

module.exports = router;
