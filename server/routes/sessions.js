const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const ctrl    = require('../controllers/sessionController');

router.post('/start',     auth, ctrl.startSession);
router.post('/stop/:id',  auth, ctrl.stopSession);
router.get('/stats',      auth, ctrl.getStats);

module.exports = router;
