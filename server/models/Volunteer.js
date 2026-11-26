const mongoose = require('mongoose');
module.exports = mongoose.model('Volunteer', new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  event: { type: String, required: true },
  availability: { type: String, required: true },
}, { timestamps: true, collection: 'volunteers' }));
