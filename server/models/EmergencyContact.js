const mongoose = require('mongoose');

const emergencyContactSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['police', 'ambulance', 'fire', 'family', 'other'], 
    default: 'other' 
  }
});

module.exports = mongoose.model('EmergencyContact', emergencyContactSchema);
