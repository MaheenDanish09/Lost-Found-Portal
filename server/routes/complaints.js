const router = require('express').Router();
const Complaint = require('../models/Complaint');
const { protect, allow } = require('../middleware/auth');

router.use(protect);

router.post('/', async (req, res) => {
  try {
    const c = await Complaint.create({ userId: req.user._id, category: req.body.category, description: req.body.description });
    res.status(201).json(c);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// Students see their own; staff/admin see all
router.get('/', async (req, res) => {
  const filter = req.user.role === 'student' ? { userId: req.user._id } : {};
  res.json(await Complaint.find(filter).populate('userId', 'name').sort('-createdAt'));
});

router.patch('/:id/status', allow('staff', 'admin'), async (req, res) => {
  const { status } = req.body;
  if (!['Submitted', 'In Progress', 'Resolved'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const c = await Complaint.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!c) return res.status(404).json({ message: 'Complaint not found' });
  req.app.get('io').to(String(c.userId)).emit('notification', { kind: 'status', message: `Your ${c.category} complaint is now "${c.status}"` });
  res.json(c);
});

module.exports = router;
