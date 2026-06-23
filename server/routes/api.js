const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const multer = require('multer');

// Cloudinary configuration helpers
const { uploadToCloudinary, removeFromCloudinary } = require('../config/cloudinary');

// Models
const Product = require('../models/Product');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Order = require('../models/Order');

// Multer Config
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Local stream upload function has been migrated to server/config/cloudinary.js

// Admin Authentication Middleware
const auth = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No authentication token, access denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mopure_fallback_secret');
    req.admin = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token verification failed, authorization denied' });
  }
};

// ==================== AUTHENTICATION ====================

// Login
router.post('/auth/login', (req, res) => {
  try {
    const { username, password } = req.body;
    
    const configUsername = process.env.ADMIN_USERNAME || 'admin';
    const configPassword = process.env.ADMIN_PASSWORD || 'mopure_admin_2026';

    if (username === configUsername && password === configPassword) {
      const token = jwt.sign(
        { username }, 
        process.env.JWT_SECRET || 'mopure_fallback_secret',
        { expiresIn: '24h' }
      );
      return res.json({ token, username });
    }

    res.status(400).json({ message: 'Invalid admin credentials' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Verify token
router.get('/auth/verify', auth, (req, res) => {
  res.json({ valid: true, username: req.admin.username });
});

// ==================== DASHBOARD METRICS ====================

router.get('/admin/metrics', auth, async (req, res) => {
  try {
    const productsCount = await Product.countDocuments();
    const servicesCount = await Service.countDocuments();
    const bookingsCount = await Booking.countDocuments();
    const ordersCount = await Order.countDocuments();
    
    // Calculate total revenue from Delivered orders
    const orders = await Order.find({ status: 'Delivered' });
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

    // Recent activities
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5);
    const recentBookings = await Booking.find().sort({ createdAt: -1 }).limit(5);

    res.json({
      counts: {
        products: productsCount,
        services: servicesCount,
        bookings: bookingsCount,
        orders: ordersCount
      },
      totalRevenue,
      recentOrders,
      recentBookings
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== FILE UPLOAD ====================

router.post('/upload', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Determine target folder dynamically based on context query parameter
    const type = req.query.type || 'products';
    const folder = `mopure/${type}`;

    const result = await uploadToCloudinary(req.file.buffer, folder);
    res.json({
      imageUrl: result.imageUrl,
      cloudinaryId: result.cloudinaryId
    });
  } catch (err) {
    console.error("Cloudinary upload error:", err);
    res.status(500).json({ message: 'Image upload failed', error: err.message });
  }
});

// ==================== PRODUCTS ====================

// Get all products
router.get('/products', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single product
router.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create product (Admin)
router.post('/products', auth, async (req, res) => {
  try {
    const { name, description, price, category, imageUrl, cloudinaryId, stock, featured } = req.body;
    const newProduct = new Product({
      name,
      description,
      price,
      category,
      imageUrl,
      cloudinaryId,
      stock,
      featured
    });
    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update product (Admin)
router.put('/products/:id', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Clean up the old image from Cloudinary if a new image was uploaded
    if (req.body.cloudinaryId && 
        product.cloudinaryId && 
        product.cloudinaryId !== req.body.cloudinaryId) {
      await removeFromCloudinary(product.cloudinaryId);
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    res.json(updatedProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete product (Admin)
router.delete('/products/:id', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Clean up the image from Cloudinary
    if (product.cloudinaryId) {
      await removeFromCloudinary(product.cloudinaryId);
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== SERVICES ====================

// Get all services
router.get('/services', async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: 1 });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create service (Admin)
router.post('/services', auth, async (req, res) => {
  try {
    const { title, description, imageUrl, cloudinaryId, benefits } = req.body;
    const newService = new Service({
      title,
      description,
      imageUrl,
      cloudinaryId,
      benefits
    });
    const savedService = await newService.save();
    res.status(201).json(savedService);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update service (Admin)
router.put('/services/:id', auth, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    // Clean up the old image from Cloudinary if a new image was uploaded
    if (req.body.cloudinaryId && 
        service.cloudinaryId && 
        service.cloudinaryId !== req.body.cloudinaryId) {
      await removeFromCloudinary(service.cloudinaryId);
    }

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    res.json(updatedService);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete service (Admin)
router.delete('/services/:id', auth, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    // Clean up the image from Cloudinary
    if (service.cloudinaryId) {
      await removeFromCloudinary(service.cloudinaryId);
    }

    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: 'Service deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== BOOKINGS (SERVICE INQUIRIES) ====================

// Submit booking inquiry (Public)
router.post('/bookings', async (req, res) => {
  try {
    const { customerName, customerEmail, customerPhone, serviceName, message } = req.body;
    
    if (!customerName || !customerEmail || !customerPhone || !serviceName) {
      return res.status(400).json({ message: 'Please provide all required fields.' });
    }

    const newBooking = new Booking({
      customerName,
      customerEmail,
      customerPhone,
      serviceName,
      message
    });
    const savedBooking = await newBooking.save();
    res.status(201).json(savedBooking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get all bookings (Admin)
router.get('/bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update booking status (Admin)
router.put('/bookings/:id', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!updatedBooking) return res.status(404).json({ message: 'Booking not found' });
    res.json(updatedBooking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ==================== ORDERS (ECOMMERCE SECTON) ====================

// Place product order (Public)
router.post('/orders', async (req, res) => {
  try {
    const { customerName, customerEmail, customerPhone, shippingAddress, items, totalAmount } = req.body;

    if (!customerName || !customerEmail || !customerPhone || !shippingAddress || !items || !items.length) {
      return res.status(400).json({ message: 'Order must contain customer info and items.' });
    }

    const newOrder = new Order({
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      totalAmount
    });

    const savedOrder = await newOrder.save();

    // Optionally update inventory stock
    for (const item of items) {
      if (item.productId) {
        try {
          await Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: -item.quantity }
          });
        } catch (stockErr) {
          console.error(`Failed to update stock for product ${item.productId}:`, stockErr);
        }
      }
    }

    res.status(201).json(savedOrder);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get all orders (Admin)
router.get('/orders', auth, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update order status (Admin)
router.put('/orders/:id', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!updatedOrder) return res.status(404).json({ message: 'Order not found' });
    res.json(updatedOrder);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
