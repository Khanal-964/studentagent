const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const ctrl    = require('../controllers/emailController');

router.post('/configure',      auth, ctrl.configure);
router.post('/send-reminder',  auth, ctrl.sendReminder);
router.post('/weekly-summary', auth, ctrl.sendWeeklySummary);

module.exports = router;
