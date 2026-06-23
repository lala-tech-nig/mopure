const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const apiRoutes = require('./routes/api');
const Product = require('./models/Product');
const Service = require('./models/Service');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*', // For development, allow all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Check and print environment setup
console.log("---------------- MOPURE BACKEND CONFIG ----------------");
console.log(`Port: ${PORT}`);
console.log(`MongoDB URI: ${process.env.MONGODB_URI ? 'CONFIGURED' : 'NOT CONFIGURED (Using local fallback mongodb://localhost:27017/mopure)'}`);
console.log(`Cloudinary Cloud Name: ${process.env.CLOUDINARY_CLOUD_NAME ? 'CONFIGURED' : 'NOT CONFIGURED (Mock images fallback enabled)'}`);
console.log(`Admin Username: ${process.env.ADMIN_USERNAME || 'admin'}`);
console.log(`Admin Password: ${process.env.ADMIN_PASSWORD ? 'CONFIGURED' : 'mopure_admin_2026 (DEFAULT)'}`);
console.log("-------------------------------------------------------");

// Database connection
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mopure';

mongoose.connect(mongoURI)
  .then(async () => {
    console.log('MongoDB Connected Successfully.');
    await seedDefaultData();
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err.message);
    console.log('Ensure MongoDB service is running locally, or supply MONGODB_URI in a .env file.');
  });

// Seed function for default products and services
async function seedDefaultData() {
  try {
    // 1. Seed Services
    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      console.log('Seeding default services...');
      const defaultServices = [
        {
          title: 'Post Construction Cleaning',
          description: 'Deep post-renovation and construction clean-up for residential and commercial buildings. We remove dust, paint splatters, sawdust, cement residue, and construction debris, leaving your new or renovated space ready for occupation.',
          imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80',
          benefits: [
            'Thorough removal of fine construction dust from walls, vents, and fixtures',
            'Paint, plaster, and adhesive residue removal from glass and surfaces',
            'Deep polishing of newly installed tiles, floors, and steel hardware',
            'Eco-friendly waste disposal and detailed sanitation of all rooms'
          ]
        },
        {
          title: 'Office Cleaning',
          description: 'Premium corporate sanitation and routine office cleanups. We design customized cleaning programs that fit your business schedule, helping to maintain a healthy, professional, and highly productive office workspace.',
          imageUrl: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=600&q=80',
          benefits: [
            'Daily, weekly, or customized office workstation dust and sanitation',
            'Professional disinfection of high-touch surfaces, kitchens, and restrooms',
            'Carpet vacuuming and hard floor washing and polishing',
            'Flexible scheduling (after hours or weekends) to minimize business disruptions'
          ]
        },
        {
          title: 'Event and After Event Cleaning',
          description: 'Professional venue cleanup before, during, and after event production. Whether it is a corporate gala, private party, concert, wedding, or trade show, our team ensures the location is returned to its pristine state swiftly.',
          imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&q=80',
          benefits: [
            'Pre-event site preparation and final layout detailing',
            'Active waste collection and spill management during the live event',
            'Fast-track breakdown cleanup, garbage sorting, and venue return washing',
            'Flexible operations matching standard venue protocols and timeslots'
          ]
        },
        {
          title: 'Upholstery Services',
          description: 'Specialized deep cleaning and restoration of fabric and leather furniture, mattresses, curtains, and carpets. We extract deep-seated dirt, dust mites, skin flakes, odors, and stubborn stains, reviving the visual beauty and freshness of your interior accessories.',
          imageUrl: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=600&q=80',
          benefits: [
            'High-grade steam extraction to eliminate dust mites and embedded allergens',
            'Safe, fabrics-specific pH cleaning agents for tough stains and odors',
            'Leather furniture cleaning, conditioning, and polishing treatments',
            'Quick-dry techniques that prevent mold and let you use furniture sooner'
          ]
        },
        {
          title: 'Fumigation Services',
          description: 'Expert pest control and safety-first fumigation treatments. We target crawling insects, rodents, termites, mosquitoes, and viral pathogens using premium, non-staining, and low-toxicity agents approved for residential and industrial safety.',
          imageUrl: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=600&q=80',
          benefits: [
            'Comprehensive target assessment for termites, bedbugs, cockroaches, and mice',
            'Odorless and eco-friendly chemical spraying and thermal fogging treatments',
            'Preventative guidance and entry-point sealing recommendations',
            'Subsequent follow-ups and certification for corporate safety compliance'
          ]
        }
      ];
      await Service.insertMany(defaultServices);
      console.log('Seeded 5 default services.');
    }

    // 2. Seed Products
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      console.log('Seeding default products...');
      const defaultProducts = [
        {
          name: 'Mopure Nourishing Shea Butter Cream',
          description: '100% organic raw shea butter infused with lavender and vitamin E. Deeply moisturizes, repairs damaged skin, and provides long-lasting hydration and glowing skin texture.',
          price: 18500,
          category: 'Beauty and personal care',
          imageUrl: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=500&q=80',
          stock: 45,
          featured: true
        },
        {
          name: 'Double-Acting Clarifying Tea Tree Cleanser',
          description: 'Acne-clearing facial wash formulated with pure tea tree oil and salicylic acid. Gently exfoliates, balances oil production, and removes pore-clogging impurities.',
          price: 12000,
          category: 'Beauty and personal care',
          imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=500&q=80',
          stock: 30,
          featured: false
        },
        {
          name: 'Multi-Function Smart Air Fryer 5.5L',
          description: 'Premium stainless steel air fryer with digital touchscreen presets. Cook meals up to 50% faster with 85% less oil for crispy, delicious, and healthy recipes.',
          price: 110000,
          category: 'Household appliance',
          imageUrl: 'https://images.unsplash.com/photo-1621972750749-0fbb1abb7736?auto=format&fit=crop&w=500&q=80',
          stock: 15,
          featured: true
        },
        {
          name: 'High-Velocity Cordless Stick Vacuum',
          description: 'Powerful 250W suction handheld vacuum with a 45-minute runtime. Easy-steer engineering makes cleaning corners, stairs, upholstery, and carpets effortless.',
          price: 135000,
          category: 'Household appliance',
          imageUrl: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=500&q=80',
          stock: 12,
          featured: false
        },
        {
          name: 'Mopure Active Noise Cancelling Headphones',
          description: 'Wireless over-ear headphones with premium acoustic drivers. Offers hybrid ANC, high-res audio output, ultra-comfortable earcups, and up to 40 hours of playtime.',
          price: 80000,
          category: 'Electronic and gadgets',
          imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80',
          stock: 25,
          featured: true
        },
        {
          name: 'Waterproof Outdoor Bluetooth Speaker 20W',
          description: 'Rugged portable speaker with rich bass and crystal clear treble. IPX7 waterproof rating, perfect for pool parties, camping, hiking, and outdoor sound.',
          price: 38000,
          category: 'Electronic and gadgets',
          imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=500&q=80',
          stock: 50,
          featured: false
        },
        {
          name: 'Classic Vintage Leather Strap Watch',
          description: 'Timeless design watch with a genuine leather strap and minimalist dial. Water-resistant quartz watch that pairs perfectly with casual and business outfits.',
          price: 65000,
          category: 'Fashion items',
          imageUrl: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=500&q=80',
          stock: 20,
          featured: true
        },
        {
          name: 'Unisex All-Weather Rolltop Backpack',
          description: 'Anti-theft minimalist laptop backpack made of durable waterproof canvas. Features multiple inner organization compartments and USB charging port accessibility.',
          price: 48000,
          category: 'Fashion items',
          imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=500&q=80',
          stock: 35,
          featured: false
        },
        {
          name: '15W Magnetic Fast Wireless Charger',
          description: 'Premium aluminum MagSafe-compatible wireless charging stand. Auto-aligns phone for optimal charging efficiency. Fits perfectly on desks and bedside tables.',
          price: 25000,
          category: 'Phones accessories',
          imageUrl: 'https://images.unsplash.com/photo-1622445262465-2481c4574875?auto=format&fit=crop&w=500&q=80',
          stock: 60,
          featured: false
        },
        {
          name: 'Heavy-Duty 3-in-1 Braided Charging Cable',
          description: '1.5m nylon braided cable featuring Lightning, USB-C, and Micro-USB connectors. Charges three devices simultaneously with ultra-fast data sync capabilities.',
          price: 8000,
          category: 'Phones accessories',
          imageUrl: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=500&q=80',
          stock: 120,
          featured: false
        },
        {
          name: '1080p Smart WiFi Indoor Security Camera',
          description: 'Ultra-clear indoor camera with night vision, motion detection alert, and two-way audio. Connects to the Mopure mobile app for 24/7 video monitoring.',
          price: 45000,
          category: 'Home and office security',
          imageUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=500&q=80',
          stock: 40,
          featured: true
        },
        {
          name: 'Keyless biometric Bluetooth Smart Lock',
          description: 'Next-generation smart lock with 5 unlocking methods: Fingerprint, App, Passcode, Keycard, and Mechanical Backup Keys. Elevate home security instantly.',
          price: 145000,
          category: 'Home and office security',
          imageUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=500&q=80',
          stock: 18,
          featured: true
        }
      ];
      await Product.insertMany(defaultProducts);
      console.log('Seeded 12 default products.');
    }
  } catch (seedErr) {
    console.error('Error seeding default data:', seedErr.message);
  }
}

// Routes
app.use('/api', apiRoutes);

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Mopure Integrated Limited API backend. Access API via /api endpoints.' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server', error: err.message });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Mopure server running on http://localhost:${PORT}`);
});
