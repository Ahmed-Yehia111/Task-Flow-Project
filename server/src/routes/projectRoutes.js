const express = require('express');
const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  joinProjectByCode,
  getProjectMembers,
} = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getProjects);
router.get('/:id', getProject);
router.get('/:id/available-members', getProjectMembers);
router.post('/', authorize('manager'), createProject);
router.post('/join/:code', authorize('employee'), joinProjectByCode);
router.put('/:id', authorize('manager'), updateProject);
router.delete('/:id', authorize('manager'), deleteProject);

module.exports = router;
