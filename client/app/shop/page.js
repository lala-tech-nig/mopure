"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  ShoppingCart, 
  Trash2, 
  Search, 
  ArrowRight, 
  CheckCircle2, 
  Phone, 
  Mail, 
  MapPin, 
  X, 
  Plus, 
  Minus, 
  ShoppingBag,
  Eye,
  MessageCircle
} from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const ADMIN_WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || "2348150354043";

const FALLBACK_PRODUCTS = [
  {
    _id: "p1",
    name: "Mopure Nourishing Shea Butter Cream",
    description: "100% organic raw shea butter infused with lavender and vitamin E. Deeply moisturizes, repairs damaged skin, and provides long-lasting hydration and glowing skin texture.",
    price: 18500,
    category: "Beauty and personal care",
    imageUrl: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=500&q=80",
    stock: 45,
    featured: true
  },
  {
    _id: "p2",
    name: "Double-Acting Clarifying Tea Tree Cleanser",
    description: "Acne-clearing facial wash formulated with pure tea tree oil and salicylic acid. Gently exfoliates, balances oil production, and removes pore-clogging impurities.",
    price: 12000,
    category: "Beauty and personal care",
    imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=500&q=80",
    stock: 30,
    featured: false
  },
  {
    _id: "p3",
    name: "Multi-Function Smart Air Fryer 5.5L",
    description: "Premium stainless steel air fryer with digital touchscreen presets. Cook meals up to 50% faster with 85% less oil for crispy, delicious, and healthy recipes.",
    price: 110000,
    category: "Household appliance",
    imageUrl: "https://images.unsplash.com/photo-1621972750749-0fbb1abb7736?auto=format&fit=crop&w=500&q=80",
    stock: 15,
    featured: true
  },
  {
    _id: "p4",
    name: "High-Velocity Cordless Stick Vacuum",
    description: "Powerful 250W suction handheld vacuum with a 45-minute runtime. Easy-steer engineering makes cleaning corners, stairs, upholstery, and carpets effortless.",
    price: 135000,
    category: "Household appliance",
    imageUrl: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=500&q=80",
    stock: 12,
    featured: false
  },
  {
    _id: "p5",
    name: "Mopure Wireless ANC Headphones",
    description: "Wireless over-ear headphones with premium acoustic drivers. Offers hybrid ANC, high-res audio output, ultra-comfortable earcups, and up to 40 hours of playtime.",
    price: 80000,
    category: "Electronic and gadgets",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80",
    stock: 25,
    featured: true
  },
  {
    _id: "p6",
    name: "Waterproof Outdoor Bluetooth Speaker 20W",
    description: "Rugged portable speaker with rich bass and crystal clear treble. IPX7 waterproof rating, perfect for pool parties, camping, hiking, and outdoor sound.",
    price: 38000,
    category: "Electronic and gadgets",
    imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=500&q=80",
    stock: 50,
    featured: false
  },
  {
    _id: "p7",
    name: "Classic Vintage Leather Strap Watch",
    description: "Timeless design watch with a genuine leather strap and minimalist dial. Water-resistant quartz watch that pairs perfectly with casual and business outfits.",
    price: 65000,
    category: "Fashion items",
    imageUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=500&q=80",
    stock: 20,
    featured: true
  },
  {
    _id: "p8",
    name: "Unisex All-Weather Rolltop Backpack",
    description: "Anti-theft minimalist laptop backpack made of durable waterproof canvas. Features multiple inner organization compartments and USB charging port accessibility.",
    price: 48000,
    category: "Fashion items",
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=500&q=80",
    stock: 35,
    featured: false
  },
  {
    _id: "p9",
    name: "15W Magnetic Fast Wireless Charger",
    description: "Premium aluminum MagSafe-compatible wireless charging stand. Auto-aligns phone for optimal charging efficiency. Fits perfectly on desks and bedside tables.",
    price: 25000,
    category: "Phones accessories",
    imageUrl: "https://images.unsplash.com/photo-1622445262465-2481c4574875?auto=format&fit=crop&w=500&q=80",
    stock: 60,
    featured: false
  },
  {
    _id: "p10",
    name: "Heavy-Duty 3-in-1 Braided Charging Cable",
    description: "1.5m nylon braided cable featuring Lightning, USB-C, and Micro-USB connectors. Charges three devices simultaneously with ultra-fast data sync capabilities.",
    price: 8000,
    category: "Phones accessories",
    imageUrl: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=500&q=80",
    stock: 120,
    featured: false
  },
  {
    _id: "p11",
    name: "1080p Smart WiFi Security Camera",
    description: "Ultra-clear indoor camera with night vision, motion detection alert, and two-way audio. Connects to the Mopure mobile app for 24/7 video monitoring.",
    price: 45000,
    category: "Home and office security",
    imageUrl: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=500&q=80",
    stock: 40,
    featured: true
  },
  {
    _id: "p12",
    name: "Keyless Biometric Smart Door Lock",
    description: "Next-generation smart lock with 5 unlocking methods: Fingerprint, App, Passcode, Keycard, and Mechanical Backup Keys. Elevate home security instantly.",
    price: 145000,
    category: "Home and office security",
    imageUrl: "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=500&q=80",
    stock: 18,
    featured: true
  }
];

const CATEGORIES = [
  "All",
  "Beauty and personal care",
  "Household appliance",
  "Electronic and gadgets",
  "Fashion items",
  "Phones accessories",
  "Home and office security"
];

export default function ShopPage() {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  // Cart & Animation state
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartBouncing, setCartBouncing] = useState(false);

  // Modal views
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  // Form inputs
  const [checkoutForm, setCheckoutForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    shippingAddress: "",
    preferredContactMethod: "WhatsApp"
  });
  const [submittingCheckout, setSubmittingCheckout] = useState(false);

  // Scroll logic
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch catalog on start
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/products`);
        if (res.ok) {
          const data = await res.json();
          if (data.length > 0) setProducts(data);
        }
      } catch (err) {
        console.warn("Backend API offline. Operating catalog in Naira demo mode.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Sync Cart
  useEffect(() => {
    const storedCart = localStorage.getItem("mopure_cart");
    if (storedCart) {
      try {
        setCart(JSON.parse(storedCart));
      } catch (e) {
        localStorage.removeItem("mopure_cart");
      }
    }
  }, []);

  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem("mopure_cart", JSON.stringify(newCart));
    // Dispatch storage event to sync other pages
    window.dispatchEvent(new Event("storage"));
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.productId === product._id);
    let newCart;
    if (existing) {
      newCart = cart.map(item => 
        item.productId === product._id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      newCart = [...cart, {
        productId: product._id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: 1
      }];
    }
    saveCart(newCart);

    // Trigger bounce animation
    setCartBouncing(true);
    setTimeout(() => setCartBouncing(false), 600);

    // Open side panel
    setCartOpen(true);
  };

  const updateQty = (productId, delta) => {
    const newCart = cart.map(item => {
      if (item.productId === productId) {
        const nextQty = item.quantity + delta;
        return nextQty > 0 ? { ...item, quantity: nextQty } : null;
      }
      return item;
    }).filter(Boolean);
    saveCart(newCart);
  };

  const removeFromCart = (productId) => {
    const newCart = cart.filter(item => item.productId !== productId);
    saveCart(newCart);
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Submit Order and Forward to WhatsApp
  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setSubmittingCheckout(true);

    const checkoutPayload = {
      ...checkoutForm,
      items: cart,
      totalAmount: cartTotal
    };

    let orderId = "DEMO_" + Math.floor(1000 + Math.random() * 9000);

    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checkoutPayload)
      });

      if (res.ok) {
        const data = await res.json();
        if (data._id) orderId = data._id;
      } else {
        throw new Error("API checkout failed");
      }
    } catch (err) {
      console.warn("Using offline receipt generation.");
    }

    // Build pre-filled WhatsApp Message
    const orderItemsText = cart.map(item => `• ${item.name} x${item.quantity} (₦${(item.price * item.quantity).toLocaleString()})`).join("\n");
    const whatsAppMessage = 
`*MOPURE INTEGRATED LIMITED - NEW ORDER INVOICE*
---------------------------------------------
*Order Reference:* ${orderId}
*Customer Name:* ${checkoutForm.customerName}
*Phone Number:* ${checkoutForm.customerPhone}
*Email Address:* ${checkoutForm.customerEmail}
*Delivery Address:* ${checkoutForm.shippingAddress}

*Items Ordered:*
${orderItemsText}

*Total Invoiced Amount:* ₦${cartTotal.toLocaleString()}
---------------------------------------------
*Preferred Choice of Communication:* ${checkoutForm.preferredContactMethod}

_Please review this order and contact the customer via their preferred choice of communication._`;

    const whatsAppUrl = `https://api.whatsapp.com/send?phone=${ADMIN_WHATSAPP_NUMBER}&text=${encodeURIComponent(whatsAppMessage)}`;

    // Set UI success modal with info
    setSuccessMessage({
      title: "Order Logged successfully!",
      body: `Thank you, ${checkoutForm.customerName}. Your order invoice total is ₦${cartTotal.toLocaleString()}. Our team will follow up with you on WhatsApp shortly (or via ${checkoutForm.preferredContactMethod}). We are opening WhatsApp to forward your invoice now.`,
      whatsAppUrl
    });

    saveCart([]); // clear cart
    setCheckoutForm({ customerName: "", customerEmail: "", customerPhone: "", shippingAddress: "", preferredContactMethod: "WhatsApp" });
    setCheckoutOpen(false);
    setSubmittingCheckout(false);

    // Trigger auto redirect to WhatsApp
    setTimeout(() => {
      window.open(whatsAppUrl, "_blank");
    }, 2000);
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div style={{ position: "relative" }}>
      {/* ==================== NAVBAR ==================== */}
      <header className="premium-navbar scrolled">
        <div className="container nav-container">
          <Link href="/" className="logo-text">
            Mopure<span>.</span>
          </Link>

          <nav>
            <ul className="nav-links">
              <li>
                <Link href="/" className="nav-link">Home</Link>
              </li>
              <li>
                <Link href="/#services" className="nav-link">Our Services</Link>
              </li>
              <li>
                <Link href="/shop" className="nav-link active">Shop Products</Link>
              </li>
              <li>
                <Link href="/admin" className="nav-link">Admin Panel</Link>
              </li>
            </ul>
          </nav>

          <div className="nav-actions">
            <button 
              className={`cart-icon-btn ${cartBouncing ? "cart-bounce-effect" : ""}`}
              onClick={() => setCartOpen(true)}
              aria-label="Open Cart Drawer"
            >
              <ShoppingCart size={24} />
              {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
            </button>

            <Link href="/#services" className="btn btn-outline" style={{ padding: "8px 20px", fontSize: "14px" }}>
              Request Quote
            </Link>
          </div>
        </div>
      </header>

      {/* ==================== STORE HEADERS ==================== */}
      <section className="hero-section" style={{ paddingBottom: "30px", background: "radial-gradient(circle at 10% 20%, var(--primary-light) 0%, var(--white) 100%)" }}>
        <div className="container" style={{ paddingTop: "20px" }}>
          <div className="hero-badge animate-fade">
            <Sparkles size={14} /> MOPURE SECURE STORE
          </div>
          <h1 className="hero-title animate-fade" style={{ fontSize: "42px", marginBottom: "12px" }}>
            E-Commerce <span>Collections</span>
          </h1>
          <p className="hero-subtitle animate-fade" style={{ marginBottom: "20px", maxWidth: "600px" }}>
            Explore high-quality skincare items, home appliances, smartphones accessories, and 
            office security smart-locks priced in Nigerian Naira (₦). Complete your checkout and forward 
            the invoice directly to our support desk on WhatsApp.
          </p>
        </div>
      </section>

      {/* ==================== PRODUCT BROWSER ==================== */}
      <section className="shop-section" style={{ paddingTop: "30px" }}>
        <div className="container">
          {/* Filters & Search Toolbar */}
          <div className="shop-toolbar">
            <div className="category-tabs">
              {CATEGORIES.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedCategory(cat)}
                  className={`category-btn ${selectedCategory === cat ? "active" : ""}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="search-box">
              <input 
                type="text" 
                placeholder="Search products..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <Search className="search-icon" size={18} />
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div style={{ textAlign: "center", padding: "80px 0" }}>
              <div className="loading-spinner"></div>
              <p style={{ marginTop: "12px", color: "var(--neutral-gray)" }}>Loading products catalog...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0", color: "var(--neutral-gray)" }}>
              <ShoppingBag size={48} style={{ strokeWidth: 1, marginBottom: "16px" }} />
              <p>No products match your filters.</p>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <div key={product._id} className="product-card">
                  {product.featured && <span className="product-badge">Featured</span>}
                  <div className="product-img-wrapper" onClick={() => setSelectedProduct(product)}>
                    <img src={product.imageUrl} alt={product.name} />
                  </div>
                  <div className="product-info">
                    <span className="product-cat">{product.category}</span>
                    <h3 className="product-title" onClick={() => setSelectedProduct(product)}>
                      {product.name}
                    </h3>
                    <div className="product-card-bottom">
                      <span className="product-price">₦{product.price.toLocaleString()}</span>
                      <button 
                        onClick={() => addToCart(product)}
                        className="add-to-cart-btn"
                        title="Add to Cart"
                      >
                        <ShoppingCart size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer className="premium-footer">
        <div className="container">
          <div className="footer-bottom" style={{ borderTop: "none", paddingTop: "0" }}>
            <p>© {new Date().getFullYear()} Mopure Integrated Limited. All rights reserved.</p>
            <p style={{ display: "flex", gap: "24px" }}>
              <Link href="/">Back to Homepage</Link>
              <Link href="/admin">Staff Portal</Link>
            </p>
          </div>
        </div>
      </footer>

      {/* ==================== CART DRAWER ==================== */}
      <div 
        className={`cart-drawer-overlay ${cartOpen ? "open" : ""}`}
        onClick={() => setCartOpen(false)}
      ></div>
      <div className={`cart-drawer ${cartOpen ? "open" : ""}`}>
        <div className="cart-header">
          <h3 className="cart-title">
            <ShoppingBag size={20} /> Your Shopping Cart ({cartItemCount})
          </h3>
          <button className="cart-close-btn" onClick={() => setCartOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="cart-body">
          {cart.length === 0 ? (
            <div className="empty-cart-message">
              <ShoppingCart size={40} style={{ strokeWidth: 1 }} />
              <p>Your cart is empty.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.productId} className="cart-item">
                <div className="cart-item-img">
                  <img src={item.imageUrl} alt={item.name} />
                </div>
                <div className="cart-item-details">
                  <h4 className="cart-item-title">{item.name}</h4>
                  <p className="cart-item-price">₦{item.price.toLocaleString()}</p>
                  
                  <div className="cart-item-controls">
                    <div className="qty-selector">
                      <button className="qty-btn" onClick={() => updateQty(item.productId, -1)}>
                        <Minus size={12} />
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button className="qty-btn" onClick={() => updateQty(item.productId, 1)}>
                        <Plus size={12} />
                      </button>
                    </div>

                    <button 
                      className="remove-item-btn"
                      onClick={() => removeFromCart(item.productId)}
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary-row">
              <span>Items Count:</span>
              <span>{cartItemCount}</span>
            </div>
            <div className="cart-summary-total">
              <span>Total Price:</span>
              <span>₦{cartTotal.toLocaleString()}</span>
            </div>

            <button 
              onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}
              className="btn btn-primary checkout-btn"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>

      {/* ==================== PRODUCT DETAIL MODAL ==================== */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" style={{ maxWidth: "720px" }} onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)}>
              <X size={18} />
            </button>

            <div className="product-modal-grid">
              <div className="product-modal-img">
                <img src={selectedProduct.imageUrl} alt={selectedProduct.name} />
              </div>
              <div className="product-modal-info">
                <span className="product-modal-cat">{selectedProduct.category}</span>
                <h3 className="product-modal-title">{selectedProduct.name}</h3>
                <p className="product-modal-price">₦{selectedProduct.price.toLocaleString()}</p>
                <p className="product-modal-desc">{selectedProduct.description}</p>
                
                <div className="product-modal-meta">
                  <div className="product-modal-meta-row">
                    <span>Stock Availability:</span>
                    <span className="stock-tag in-stock">
                      {selectedProduct.stock > 0 ? `${selectedProduct.stock} units remaining` : "Out of Stock"}
                    </span>
                  </div>
                  <div className="product-modal-meta-row">
                    <span>Shipping Region:</span>
                    <span style={{ fontWeight: 600 }}>Nigeria Nationwide</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="btn btn-primary"
                  style={{ marginTop: "auto", width: "100%" }}
                  disabled={selectedProduct.stock <= 0}
                >
                  {selectedProduct.stock > 0 ? "Add to Shopping Cart" : "Temporarily Sold Out"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CHECKOUT MODAL ==================== */}
      {checkoutOpen && (
        <div className="modal-overlay" onClick={() => setCheckoutOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setCheckoutOpen(false)}>
              <X size={18} />
            </button>

            <div className="modal-form-header">
              <h2 style={{ fontSize: "24px" }}>Order Delivery Details</h2>
              <p style={{ color: "var(--neutral-gray)", fontSize: "14px", marginTop: "4px" }}>
                Total Order Value: <strong style={{ color: "var(--primary-dark)" }}>₦{cartTotal.toLocaleString()}</strong>
              </p>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="modal-form-body">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Your complete name"
                  className="form-input"
                  value={checkoutForm.customerName}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, customerName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input 
                  type="email" 
                  required
                  placeholder="For invoices & receipt tracking"
                  className="form-input"
                  value={checkoutForm.customerEmail}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, customerEmail: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone / WhatsApp Number *</label>
                <input 
                  type="tel" 
                  required
                  placeholder="e.g. +234 812 345 6789"
                  className="form-input"
                  value={checkoutForm.customerPhone}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, customerPhone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Delivery Address *</label>
                <textarea 
                  rows={2}
                  required
                  placeholder="Deliver address details..."
                  className="form-input"
                  style={{ resize: "vertical", fontFamily: "inherit" }}
                  value={checkoutForm.shippingAddress}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, shippingAddress: e.target.value })}
                ></textarea>
              </div>

              {/* Communication Method Choice */}
              <div className="form-group">
                <label className="form-label">Preferred Choice of Communication *</label>
                <select 
                  className="form-input"
                  required
                  value={checkoutForm.preferredContactMethod}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, preferredContactMethod: e.target.value })}
                >
                  <option value="WhatsApp">WhatsApp Message</option>
                  <option value="Phone Call">Direct Phone Call</option>
                  <option value="Email">Email Communication</option>
                </select>
                <span style={{ fontSize: "12px", color: "var(--neutral-gray)", marginTop: "4px", display: "block" }}>
                  Our team will follow up via your preferred selection.
                </span>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: "100%", marginTop: "12px" }}
                disabled={submittingCheckout}
              >
                {submittingCheckout ? "Processing Order..." : "Confirm & Place Order"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== GLOBAL SUCCESS MODAL ==================== */}
      {successMessage && (
        <div className="modal-overlay" onClick={() => setSuccessMessage(null)}>
          <div className="modal-content" style={{ maxWidth: "480px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: "40px 32px", textAlign: "center" }}>
              <div 
                style={{ 
                  width: "60px", 
                  height: "60px", 
                  borderRadius: "50%", 
                  backgroundColor: "var(--primary-light)", 
                  color: "var(--primary-accent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 24px auto"
                }}
              >
                <CheckCircle2 size={32} />
              </div>
              <h2 style={{ fontSize: "22px", marginBottom: "12px" }}>{successMessage.title}</h2>
              <p style={{ color: "var(--neutral-gray)", fontSize: "14px", lineHeight: 1.6, marginBottom: "28px" }}>
                {successMessage.body}
              </p>
              
              {successMessage.whatsAppUrl && (
                <a 
                  href={successMessage.whatsAppUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn btn-dark" 
                  style={{ width: "100%", display: "flex", gap: "8px", justifyContent: "center", marginBottom: "12px", backgroundColor: "#25D366", color: "var(--white)" }}
                >
                  <MessageCircle size={18} /> Open WhatsApp Manually
                </a>
              )}

              <button onClick={() => setSuccessMessage(null)} className="btn btn-outline" style={{ width: "100%" }}>
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
