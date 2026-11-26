const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const Item = require('../models/LostFoundItem');
const { protect } = require('../middleware/auth');
const { sharedKeywords } = require('../utils/match');

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '..', 'uploads'),
    filename: (req, file, cb) => cb(null, `${Date.now()}${path.extname(file.originalname)}`),
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('image/')),
});

router.use(protect);

// All items (for browsing/matching), or ?mine=1
router.get('/', async (req, res) => {
  const filter = req.query.mine ? { userId: req.user._id } : {};
  res.json(await Item.find(filter).populate('userId', 'name').sort('-createdAt'));
});

router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { type, title, description, imageUrl } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : imageUrl || '';
    const item = await Item.create({ userId: req.user._id, type, title, description, image });

    // Keyword matching against the opposite type
    const io = req.app.get('io');
    const others = await Item.find({ type: type === 'lost' ? 'found' : 'lost', status: 'Pending', userId: { $ne: req.user._id } });
    for (const o of others) {
      const shared = sharedKeywords(item, o);
      if (shared.length >= 2) {
        io.to(String(req.user._id)).emit('notification', { kind: 'match', message: `Possible match for "${item.title}": "${o.title}" (${shared.join(', ')})` });
        io.to(String(o.userId)).emit('notification', { kind: 'match', message: `Possible match for "${o.title}": "${item.title}" (${shared.join(', ')})` });
      }
    }
    res.status(201).json(item);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.patch('/:id/status', async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  if (String(item.userId) !== String(req.user._id) && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Access denied' });
  item.status = item.status === 'Pending' ? 'Found' : 'Pending';
  await item.save();
  req.app.get('io').to(String(item.userId)).emit('notification', { kind: 'status', message: `"${item.title}" is now ${item.status}` });
  res.json(item);
});

router.delete('/:id', async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  if (String(item.userId) !== String(req.user._id) && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Access denied' });
  await item.deleteOne();
  res.json({ message: 'Deleted' });
});

module.exports = router;
