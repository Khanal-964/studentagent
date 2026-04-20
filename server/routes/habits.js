const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const ctrl    = require('../controllers/habitController');

router.get('/',              auth, ctrl.getHabits);
router.post('/',             auth, ctrl.createHabit);
router.delete('/:id',        auth, ctrl.deleteHabit);
router.post('/:id/checkin',  auth, ctrl.checkIn);
router.get('/streak',        auth, ctrl.getStreaks);

module.exports = router;
