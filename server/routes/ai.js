const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const ctrl    = require('../controllers/aiController');

router.post('/ask',        auth, ctrl.ask);
router.post('/quiz',       auth, ctrl.quiz);
router.post('/summarize',  auth, ctrl.summarize);
router.post('/study-plan', auth, ctrl.studyPlan);

module.exports = router;
