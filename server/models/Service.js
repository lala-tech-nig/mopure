const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Service title is required'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    required: [true, 'Service description is required']
  },
  imageUrl: {
    type: String,
    required: [true, 'Service image URL is required']
  },
  cloudinaryId: {
    type: String
  },
  benefits: [{
    type: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', ServiceSchema);
