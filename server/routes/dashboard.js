const router = require('express').Router();
const Item = require('../models/LostFoundItem');
const Complaint = require('../models/Complaint');
const Volunteer = require('../models/Volunteer');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  const own = { userId: req.user._id };
  const [items, complaints, volunteers] = await Promise.all([
    Item.find(own).sort('-createdAt'),
    Complaint.find(req.user.role === 'student' ? own : {}).sort('-createdAt'),
    Volunteer.find(req.user.role === 'admin' ? {} : own).sort('-createdAt'),
  ]);
  res.json({ items, complaints, volunteers });
});

module.exports = router;
