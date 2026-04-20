const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { 
    type: String, 
    enum: ['shaking', 'damage', 'collapse', 'road_blocked'],
    required: true 
  },
  description: { type: String },
  location: { type: String, required: true },
  lat: { type: Number },
  lng: { type: Number },
  time: { type: Date, default: Date.now },
  status: { 
    type: String, 
    enum: ['pending', 'verified', 'rejected'], 
    default: 'pending' 
  }
});

module.exports = mongoose.model('Report', reportSchema);
