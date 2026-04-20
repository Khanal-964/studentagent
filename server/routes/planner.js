const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const ctrl    = require('../controllers/plannerController');

router.get('/tasks',        auth, ctrl.getTasks);
router.post('/tasks',       auth, ctrl.createTask);
router.put('/tasks/:id',    auth, ctrl.updateTask);
router.delete('/tasks/:id', auth, ctrl.deleteTask);
router.get('/stats',        auth, ctrl.getStats);

module.exports = router;
