const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  relation: { type: String, required: true },
  status: { type: String, enum: ['safe', 'unknown', 'danger'], default: 'unknown' },
  lastSeen: { type: Date, default: Date.now },
  location: { type: String },
  battery: { type: Number }
});

module.exports = mongoose.model('FamilyMember', familyMemberSchema);
