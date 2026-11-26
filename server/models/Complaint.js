const mongoose = require('mongoose');
module.exports = mongoose.model('Complaint', new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, enum: ['Internet', 'Electricity', 'Water', 'Maintenance', 'Other'], required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['Submitted', 'In Progress', 'Resolved'], default: 'Submitted' },
}, { timestamps: true, collection: 'complaints' }));
