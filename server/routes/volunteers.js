const router = require('express').Router();
const Volunteer = require('../models/Volunteer');
const { protect, allow } = require('../middleware/auth');

router.use(protect);

router.post('/', async (req, res) => {
  try {
    const { name, event, availability } = req.body;
    res.status(201).json(await Volunteer.create({ userId: req.user._id, name, event, availability }));
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.get('/mine', async (req, res) => res.json(await Volunteer.find({ userId: req.user._id }).sort('-createdAt')));

router.get('/', allow('admin'), async (req, res) =>
  res.json(await Volunteer.find().populate('userId', 'email').sort('-createdAt')));

module.exports = router;
