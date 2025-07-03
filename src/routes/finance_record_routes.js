const express = require('express');
const router = express.Router();
const financeRecordController = require('../controllers/finance_record_controller');
const auth = require('../middlewares/auth_middleware');

router.get('/', auth(['admin', 'staff']), financeRecordController.index);
router.get('/income', auth(['admin', 'staff']), financeRecordController.listIncome);
router.get('/expense', auth(['admin', 'staff']), financeRecordController.listExpense);
router.get('/incomes/summary', auth(['admin', 'staff']), financeRecordController.dailyIncomesSummary);
router.get('/expenses/summary', auth(['admin', 'staff']), financeRecordController.dailyExpensesSummary);

router.post('/income', auth(['admin', 'staff']), financeRecordController.createIncome);
router.post('/expense', auth(['admin', 'staff']), financeRecordController.createExpense);
router.post('/expense/:uuid/approve', auth(['admin', 'staff']), financeRecordController.approveExpense);
router.post('/expense/:uuid/reject', auth(['admin', 'staff']), financeRecordController.rejectExpense);



module.exports = router;
