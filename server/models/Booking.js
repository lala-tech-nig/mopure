const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true
  },
  customerEmail: {
    type: String,
    required: [true, 'Customer email is required'],
    trim: true
  },
  customerPhone: {
    type: String,
    required: [true, 'Customer phone is required']
  },
  serviceName: {
    type: String,
    required: [true, 'Service name is required']
  },
  bookingDate: {
    type: Date,
    default: Date.now
  },
  message: {
    type: String
  },
  status: {
    type: String,
    enum: ['Pending', 'Contacted', 'Completed'],
    default: 'Pending'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Booking', BookingSchema);
