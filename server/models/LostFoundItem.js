const mongoose = require('mongoose');
module.exports = mongoose.model('LostFoundItem', new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['lost', 'found'], required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Found'], default: 'Pending' },
}, { timestamps: true, collection: 'lostfounditems' }));
