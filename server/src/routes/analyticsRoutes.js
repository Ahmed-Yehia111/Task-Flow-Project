const express = require('express');
const {
  getUsers,
  getUser,
  getPersonalAnalytics,
  getManagerAnalytics,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/users', authorize('manager'), getUsers);
router.get('/users/:id', getUser);
router.get('/personal', getPersonalAnalytics);
router.get('/manager', authorize('manager'), getManagerAnalytics);

module.exports = router;
