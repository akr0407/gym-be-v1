const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboard_controller');
const auth = require('../middlewares/auth_middleware');

// Endpoint tunggal untuk mengambil semua data dasbor
// Biasanya hanya bisa diakses oleh admin atau staff
router.get('/summary', auth(['admin', 'staff']), DashboardController.getSummary);

module.exports = router;