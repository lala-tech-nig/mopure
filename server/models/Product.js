const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Product description is required']
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: String,
    required: [true, 'Product category is required'],
    enum: [
      'Beauty and personal care',
      'Household appliance',
      'Electronic and gadgets',
      'Fashion items',
      'Phones accessories',
      'Home and office security'
    ]
  },
  imageUrl: {
    type: String,
    required: [true, 'Product image URL is required']
  },
  cloudinaryId: {
    type: String
  },
  stock: {
    type: Number,
    default: 10,
    min: [0, 'Stock cannot be negative']
  },
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', ProductSchema);
