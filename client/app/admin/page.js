"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  ShoppingBag, 
  Calendar, 
  CreditCard, 
  DollarSign, 
  LogOut, 
  LayoutDashboard, 
  Plus, 
  Pencil, 
  Trash, 
  Check, 
  X, 
  Upload,
  Eye
} from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const CATEGORIES = [
  "Beauty and personal care",
  "Household appliance",
  "Electronic and gadgets",
  "Fashion items",
  "Phones accessories",
  "Home and office security"
];

// Offline dummy data for admin preview
const INITIAL_MOCK_METRICS = {
  counts: { products: 12, services: 5, bookings: 4, orders: 3 },
  totalRevenue: 305000.00,
  recentOrders: [
    { _id: "o1", customerName: "Sarah Connor", customerPhone: "08031234567", items: [{ name: "Biometric Smart Lock", price: 145000.00, quantity: 1 }], totalAmount: 145000.00, status: "Pending", createdAt: new Date().toISOString() },
    { _id: "o2", customerName: "David Beck", customerPhone: "08149876543", items: [{ name: "ANC Headphones", price: 80000.00, quantity: 2 }], totalAmount: 160000.00, status: "Delivered", createdAt: new Date(Date.now() - 86400000).toISOString() }
  ],
  recentBookings: [
    { _id: "b1", customerName: "Alesha Dixon", serviceName: "Post Construction Cleaning", customerPhone: "09055556666", status: "Pending", createdAt: new Date().toISOString() },
    { _id: "b2", customerName: "Marcus Aurelius", serviceName: "Fumigation Services", customerPhone: "08088889999", status: "Contacted", createdAt: new Date(Date.now() - 43200000).toISOString() }
  ]
};

export default function AdminPage() {
  const [token, setToken] = useState(null);
  const [username, setUsername] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Login form fields
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");

  // Dashboard state
  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard, products, services, bookings, orders
  const [metrics, setMetrics] = useState(INITIAL_MOCK_METRICS);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  
  // Refresh toggles
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // CRUD Modal forms
  const [productModal, setProductModal] = useState({ open: false, isEdit: false, data: null });
  const [serviceModal, setServiceModal] = useState({ open: false, isEdit: false, data: null });

  // Form inputs
  const [productForm, setProductForm] = useState({
    name: "", description: "", price: "", category: CATEGORIES[0], stock: 10, imageUrl: "", featured: false
  });
  const [serviceForm, setServiceForm] = useState({
    title: "", description: "", imageUrl: "", benefits: ""
  });
  
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submittingForm, setSubmittingForm] = useState(false);

  // Authenticate token on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("mopure_admin_token");
    if (storedToken) {
      verifyToken(storedToken);
    } else {
      setLoadingAuth(false);
    }
  }, []);

  const verifyToken = async (authToken) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/verify`, {
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setToken(authToken);
        setUsername(data.username);
        setIsDemoMode(false);
      } else {
        localStorage.removeItem("mopure_admin_token");
      }
    } catch (err) {
      // Offline fallback: verify mock token for local testing
      if (authToken === "demo_mode_token") {
        setToken(authToken);
        setUsername("MockAdmin");
        setIsDemoMode(true);
      } else {
        localStorage.removeItem("mopure_admin_token");
      }
    } finally {
      setLoadingAuth(false);
    }
  };

  // Handle Login submission
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUser, password: loginPass })
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("mopure_admin_token", data.token);
        setToken(data.token);
        setUsername(data.username);
        setIsDemoMode(false);
      } else {
        const errData = await res.json();
        throw new Error(errData.message || "Invalid credentials");
      }
    } catch (err) {
      // Offline demo login fallback
      const defaultUser = "admin";
      const defaultPass = "mopure_admin_2026";
      
      if (loginUser === defaultUser && loginPass === defaultPass) {
        localStorage.setItem("mopure_admin_token", "demo_mode_token");
        setToken("demo_mode_token");
        setUsername("MockAdmin");
        setIsDemoMode(true);
        console.warn("Connected in Demo Mode (backend server offline)");
      } else {
        setLoginError(err.message || "Connection refused & fallback credentials mismatch.");
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("mopure_admin_token");
    setToken(null);
    setUsername("");
    setIsDemoMode(false);
  };

  // Load Dashboard Data based on active tab
  useEffect(() => {
    if (!token) return;

    const loadTabDetails = async () => {
      try {
        const headers = { "Authorization": `Bearer ${token}` };

        if (activeTab === "dashboard") {
          const res = await fetch(`${API_BASE_URL}/admin/metrics`, { headers });
          if (res.ok) {
            const data = await res.json();
            setMetrics(data);
          }
        } else if (activeTab === "products") {
          const res = await fetch(`${API_BASE_URL}/products`);
          if (res.ok) {
            const data = await res.json();
            setProducts(data);
          }
        } else if (activeTab === "services") {
          const res = await fetch(`${API_BASE_URL}/services`);
          if (res.ok) {
            const data = await res.json();
            setServices(data);
          }
        } else if (activeTab === "bookings") {
          const res = await fetch(`${API_BASE_URL}/bookings`, { headers });
          if (res.ok) {
            const data = await res.json();
            setBookings(data);
          }
        } else if (activeTab === "orders") {
          const res = await fetch(`${API_BASE_URL}/orders`, { headers });
          if (res.ok) {
            const data = await res.json();
            setOrders(data);
          }
        }
      } catch (err) {
        console.warn("Failed to load live data, operating in mock visual mode.");
      }
    };

    loadTabDetails();
  }, [token, activeTab, refreshTrigger]);

  // Handle Image Upload using Cloudinary backend pipeline
  const handleImageUpload = async (e, mode) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const typeParam = mode === "product" ? "products" : "services";
      const res = await fetch(`${API_BASE_URL}/upload?type=${typeParam}`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        if (mode === "product") {
          setProductForm(prev => ({ ...prev, imageUrl: data.imageUrl, cloudinaryId: data.cloudinaryId }));
        } else {
          setServiceForm(prev => ({ ...prev, imageUrl: data.imageUrl, cloudinaryId: data.cloudinaryId }));
        }
      } else {
        throw new Error("Cloudinary upload request failed.");
      }
    } catch (err) {
      // Fallback stock images for demo mode
      console.warn("Using placeholder image fallback.");
      const fallbackUrl = mode === "product" 
        ? "https://images.unsplash.com/photo-1621972750749-0fbb1abb7736?auto=format&fit=crop&w=500&q=80"
        : "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=600&q=80";
      
      if (mode === "product") {
        setProductForm(prev => ({ ...prev, imageUrl: fallbackUrl, cloudinaryId: "mock_image_id" }));
      } else {
        setServiceForm(prev => ({ ...prev, imageUrl: fallbackUrl, cloudinaryId: "mock_image_id" }));
      }
    } finally {
      setUploadingImage(false);
    }
  };

  // Create or Update Product
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setSubmittingForm(true);

    const payload = {
      ...productForm,
      price: parseFloat(productForm.price),
      stock: parseInt(productForm.stock)
    };

    try {
      const url = productModal.isEdit 
        ? `${API_BASE_URL}/products/${productModal.data._id}`
        : `${API_BASE_URL}/products`;
      
      const method = productModal.isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setProductModal({ open: false, isEdit: false, data: null });
        setRefreshTrigger(prev => prev + 1);
      } else {
        throw new Error("Submit failed");
      }
    } catch (err) {
      // Demo mock submission
      if (isDemoMode) {
        if (productModal.isEdit) {
          setProducts(prev => prev.map(item => item._id === productModal.data._id ? { ...item, ...payload } : item));
        } else {
          setProducts(prev => [{ ...payload, _id: "temp_" + Date.now() }, ...prev]);
        }
        setProductModal({ open: false, isEdit: false, data: null });
      }
    } finally {
      setSubmittingForm(false);
    }
  };

  // Create or Update Service
  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    setSubmittingForm(true);

    const payload = {
      ...serviceForm,
      benefits: serviceForm.benefits.split(",").map(b => b.trim()).filter(Boolean)
    };

    try {
      const url = serviceModal.isEdit 
        ? `${API_BASE_URL}/services/${serviceModal.data._id}`
        : `${API_BASE_URL}/services`;
      
      const method = serviceModal.isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setServiceModal({ open: false, isEdit: false, data: null });
        setRefreshTrigger(prev => prev + 1);
      } else {
        throw new Error("Submit failed");
      }
    } catch (err) {
      if (isDemoMode) {
        if (serviceModal.isEdit) {
          setServices(prev => prev.map(item => item._id === serviceModal.data._id ? { ...item, ...payload } : item));
        } else {
          setServices(prev => [{ ...payload, _id: "temp_" + Date.now() }, ...prev]);
        }
        setServiceModal({ open: false, isEdit: false, data: null });
      }
    } finally {
      setSubmittingForm(false);
    }
  };

  // Delete product
  const deleteProduct = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setRefreshTrigger(prev => prev + 1);
      } else {
        throw new Error("Delete failed");
      }
    } catch (err) {
      if (isDemoMode) {
        setProducts(prev => prev.filter(item => item._id !== id));
      }
    }
  };

  // Delete service
  const deleteService = async (id) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/services/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setRefreshTrigger(prev => prev + 1);
      } else {
        throw new Error("Delete failed");
      }
    } catch (err) {
      if (isDemoMode) {
        setServices(prev => prev.filter(item => item._id !== id));
      }
    }
  };

  // Toggle Booking status (Pending -> Contacted -> Completed)
  const toggleBookingStatus = async (id, currentStatus) => {
    const nextStatusMap = { "Pending": "Contacted", "Contacted": "Completed", "Completed": "Pending" };
    const nextStatus = nextStatusMap[currentStatus] || "Pending";

    try {
      const res = await fetch(`${API_BASE_URL}/bookings/${id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        setRefreshTrigger(prev => prev + 1);
      } else {
        throw new Error("Update status failed");
      }
    } catch (err) {
      if (isDemoMode) {
        setBookings(prev => prev.map(item => item._id === id ? { ...item, status: nextStatus } : item));
        setMetrics(prev => ({
          ...prev,
          recentBookings: prev.recentBookings.map(item => item._id === id ? { ...item, status: nextStatus } : item)
        }));
      }
    }
  };

  // Toggle Order status (Pending -> Processing -> Shipped -> Delivered -> Cancelled)
  const toggleOrderStatus = async (id, currentStatus) => {
    const nextStatusMap = { 
      "Pending": "Processing", 
      "Processing": "Shipped", 
      "Shipped": "Delivered", 
      "Delivered": "Cancelled", 
      "Cancelled": "Pending" 
    };
    const nextStatus = nextStatusMap[currentStatus] || "Pending";

    try {
      const res = await fetch(`${API_BASE_URL}/orders/${id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        setRefreshTrigger(prev => prev + 1);
      } else {
        throw new Error("Update order status failed");
      }
    } catch (err) {
      if (isDemoMode) {
        setOrders(prev => prev.map(item => item._id === id ? { ...item, status: nextStatus } : item));
        setMetrics(prev => ({
          ...prev,
          recentOrders: prev.recentOrders.map(item => item._id === id ? { ...item, status: nextStatus } : item)
        }));
      }
    }
  };

  // Open product modal helper
  const openProductModal = (isEdit = false, item = null) => {
    if (isEdit && item) {
      setProductForm({
        name: item.name,
        description: item.description,
        price: item.price.toString(),
        category: item.category,
        stock: item.stock,
        imageUrl: item.imageUrl,
        featured: item.featured || false
      });
      setProductModal({ open: true, isEdit: true, data: item });
    } else {
      setProductForm({
        name: "", description: "", price: "", category: CATEGORIES[0], stock: 10, imageUrl: "", featured: false
      });
      setProductModal({ open: true, isEdit: false, data: null });
    }
  };

  // Open service modal helper
  const openServiceModal = (isEdit = false, item = null) => {
    if (isEdit && item) {
      setServiceForm({
        title: item.title,
        description: item.description,
        imageUrl: item.imageUrl,
        benefits: item.benefits ? item.benefits.join(", ") : ""
      });
      setServiceModal({ open: true, isEdit: true, data: item });
    } else {
      setServiceForm({
        title: "", description: "", imageUrl: "", benefits: ""
      });
      setServiceModal({ open: true, isEdit: false, data: null });
    }
  };

  if (loadingAuth) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div className="loading-spinner"></div>
      </div>
    );
  }

  // ==================== LOGIN COMPONENT ====================
  if (!token) {
    return (
      <div className="admin-login-wrapper">
        <div className="admin-login-card">
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", backgroundColor: "var(--primary-light)", color: "var(--primary-accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Sparkles size={24} />
            </div>
          </div>
          <h2 className="admin-login-title">Staff Portal</h2>
          <p className="admin-login-subtitle">Sign in to control website sections & products</p>
          
          {loginError && <div className="error-alert">{loginError}</div>}
          
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input 
                type="text" 
                required
                className="form-input"
                placeholder="e.g. admin"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
              />
            </div>
            
            <div className="form-group" style={{ marginBottom: "32px" }}>
              <label className="form-label">Password</label>
              <input 
                type="password" 
                required
                className="form-input"
                placeholder="••••••••"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
              Sign In to Dashboard
            </button>
            
            <div style={{ marginTop: "24px", textAlign: "center" }}>
              <Link href="/" style={{ fontSize: "14px", color: "var(--neutral-gray)" }}>
                ← Back to Homepage
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ==================== DASHBOARD PANEL ====================
  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Navbar duplicate / header */}
      <header className="premium-navbar scrolled">
        <div className="container nav-container">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Link href="/" className="logo-text">Mopure<span>.</span></Link>
            <span 
              style={{ 
                fontSize: "11px", 
                backgroundColor: isDemoMode ? "var(--warning)" : "var(--success)", 
                color: isDemoMode ? "#78350f" : "#065f46", 
                padding: "2px 8px", 
                borderRadius: "999px",
                fontWeight: 700,
                textTransform: "uppercase"
              }}
            >
              {isDemoMode ? "Demo Mode" : "Online Mode"}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
            <span style={{ fontSize: "14px", color: "var(--neutral-gray)" }}>
              Welcome back, <strong>{username}</strong>
            </span>
            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: "6px 16px", fontSize: "13px", display: "flex", gap: "6px" }}>
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </div>
      </header>

      <div className="admin-container">
        {/* Sidebar Nav */}
        <aside className="admin-sidebar">
          <div 
            onClick={() => setActiveTab("dashboard")} 
            className={`admin-menu-item ${activeTab === "dashboard" ? "active" : ""}`}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </div>
          
          <div 
            onClick={() => setActiveTab("products")} 
            className={`admin-menu-item ${activeTab === "products" ? "active" : ""}`}
          >
            <ShoppingBag size={18} />
            <span>Manage Products</span>
          </div>

          <div 
            onClick={() => setActiveTab("services")} 
            className={`admin-menu-item ${activeTab === "services" ? "active" : ""}`}
          >
            <Sparkles size={18} />
            <span>Manage Services</span>
          </div>

          <div 
            onClick={() => setActiveTab("bookings")} 
            className={`admin-menu-item ${activeTab === "bookings" ? "active" : ""}`}
          >
            <Calendar size={18} />
            <span>Inquiries / Bookings</span>
          </div>

          <div 
            onClick={() => setActiveTab("orders")} 
            className={`admin-menu-item ${activeTab === "orders" ? "active" : ""}`}
          >
            <CreditCard size={18} />
            <span>Orders Manager</span>
          </div>
        </aside>

        {/* Dashboard Main Workspace */}
        <main className="admin-main animate-fade">
          {/* TAB 1: DASHBOARD STATS */}
          {activeTab === "dashboard" && (
            <div>
              <div className="admin-title-row">
                <div>
                  <h1 style={{ fontSize: "32px" }}>Overview Dashboard</h1>
                  <p style={{ color: "var(--neutral-gray)" }}>Performance metrics and latest updates.</p>
                </div>
              </div>

              {/* Counts Grid */}
              <div className="stats-grid">
                <div className="stats-card">
                  <div className="stats-card-icon"><ShoppingBag size={20} /></div>
                  <div className="stats-card-details">
                    <h4>Products</h4>
                    <p>{metrics?.counts?.products || 0}</p>
                  </div>
                </div>

                <div className="stats-card">
                  <div className="stats-card-icon"><Sparkles size={20} /></div>
                  <div className="stats-card-details">
                    <h4>Services</h4>
                    <p>{metrics?.counts?.services || 0}</p>
                  </div>
                </div>

                <div className="stats-card">
                  <div className="stats-card-icon"><Calendar size={20} /></div>
                  <div className="stats-card-details">
                    <h4>Inquiries</h4>
                    <p>{metrics?.counts?.bookings || 0}</p>
                  </div>
                </div>

                <div className="stats-card" style={{ borderLeft: "4px solid var(--success)" }}>
                  <div className="stats-card-icon" style={{ backgroundColor: "#d1fae5", color: "var(--success)" }}><DollarSign size={20} /></div>
                  <div className="stats-card-details">
                    <h4>Total Income</h4>
                    <p>₦{(metrics?.totalRevenue || 0).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Double Column Recents */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px" }}>
                {/* Recent Bookings */}
                <div className="admin-table-card">
                  <div className="admin-table-header">
                    <h3 className="admin-table-title">Recent Service Inquiries</h3>
                    <button onClick={() => setActiveTab("bookings")} className="btn btn-outline" style={{ padding: "6px 12px", fontSize: "12px" }}>View All</button>
                  </div>
                  <div className="table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Client</th>
                          <th>Service Requested</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(metrics?.recentBookings || []).map((b) => (
                          <tr key={b._id}>
                            <td>
                              <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                              <div style={{ fontSize: "12px", color: "var(--neutral-gray)" }}>{b.customerPhone}</div>
                            </td>
                            <td>{b.serviceName}</td>
                            <td>
                              <span className={`status-pill ${b.status.toLowerCase()}`}>{b.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="admin-table-card">
                  <div className="admin-table-header">
                    <h3 className="admin-table-title">Recent Orders</h3>
                    <button onClick={() => setActiveTab("orders")} className="btn btn-outline" style={{ padding: "6px 12px", fontSize: "12px" }}>View All</button>
                  </div>
                  <div className="table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Buyer</th>
                          <th>Total Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(metrics?.recentOrders || []).map((o) => (
                          <tr key={o._id}>
                            <td>
                              <div style={{ fontWeight: 600 }}>{o.customerName}</div>
                              <div style={{ fontSize: "12px", color: "var(--neutral-gray)" }}>{o.customerPhone}</div>
                            </td>
                            <td>₦{o.totalAmount.toLocaleString()}</td>
                            <td>
                              <span className={`status-pill ${o.status.toLowerCase()}`}>{o.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS MANAGER */}
          {activeTab === "products" && (
            <div>
              <div className="admin-title-row">
                <div>
                  <h1 style={{ fontSize: "32px" }}>Products Catalog</h1>
                  <p style={{ color: "var(--neutral-gray)" }}>Manage inventory listings and details.</p>
                </div>
                <button onClick={() => openProductModal(false)} className="btn btn-primary" style={{ display: "flex", gap: "8px" }}>
                  <Plus size={16} /> Add Product
                </button>
              </div>

              <div className="admin-table-card">
                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>Product Details</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Featured</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: "center", padding: "40px 0", color: "var(--neutral-gray)" }}>
                            No products loaded. Click 'Add Product' to build the catalog.
                          </td>
                        </tr>
                      ) : (
                        products.map((prod) => (
                          <tr key={prod._id}>
                            <td>
                              <img 
                                src={prod.imageUrl} 
                                alt={prod.name} 
                                style={{ width: "48px", height: "48px", objectFit: "cover", borderRadius: "var(--border-radius-sm)" }}
                              />
                            </td>
                            <td>
                              <div style={{ fontWeight: 700, color: "var(--primary-dark)" }}>{prod.name}</div>
                              <div style={{ fontSize: "12px", color: "var(--neutral-gray)", maxWidth: "300px", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                                {prod.description}
                              </div>
                            </td>
                            <td>{prod.category}</td>
                            <td style={{ fontWeight: 600 }}>₦{prod.price.toLocaleString()}</td>
                            <td>
                              <span style={{ fontWeight: 700, color: prod.stock > 5 ? "var(--neutral-dark)" : "var(--danger)" }}>
                                {prod.stock} units
                              </span>
                            </td>
                            <td>{prod.featured ? "✅ Yes" : "❌ No"}</td>
                            <td style={{ textAlign: "right" }}>
                              <div className="action-buttons" style={{ justifyContent: "flex-end" }}>
                                <button className="action-btn edit" onClick={() => openProductModal(true, prod)}><Pencil size={14} /></button>
                                <button className="action-btn delete" onClick={() => deleteProduct(prod._id)}><Trash size={14} /></button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SERVICES MANAGER */}
          {activeTab === "services" && (
            <div>
              <div className="admin-title-row">
                <div>
                  <h1 style={{ fontSize: "32px" }}>Services Rendered</h1>
                  <p style={{ color: "var(--neutral-gray)" }}>Control service titles, descriptions, and feature lists.</p>
                </div>
                <button onClick={() => openServiceModal(false)} className="btn btn-primary" style={{ display: "flex", gap: "8px" }}>
                  <Plus size={16} /> Add Service
                </button>
              </div>

              <div className="admin-table-card">
                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>Title / Description</th>
                        <th>Selling Points</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ textAlign: "center", padding: "40px 0", color: "var(--neutral-gray)" }}>
                            No services active. Click 'Add Service' to create a listing.
                          </td>
                        </tr>
                      ) : (
                        services.map((serv) => (
                          <tr key={serv._id}>
                            <td>
                              <img 
                                src={serv.imageUrl} 
                                alt={serv.title} 
                                style={{ width: "64px", height: "48px", objectFit: "cover", borderRadius: "var(--border-radius-sm)" }}
                              />
                            </td>
                            <td>
                              <div style={{ fontWeight: 700, fontSize: "16px", color: "var(--primary-dark)" }}>{serv.title}</div>
                              <div style={{ fontSize: "13px", color: "var(--neutral-gray)", marginTop: "4px", lineHeight: "1.4", maxWidth: "450px" }}>
                                {serv.description}
                              </div>
                            </td>
                            <td>
                              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                                {(serv.benefits || []).map((ben, i) => (
                                  <span key={i} style={{ fontSize: "11px", backgroundColor: "var(--primary-light)", color: "var(--primary-accent)", padding: "2px 6px", borderRadius: "4px" }}>
                                    {ben}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <div className="action-buttons" style={{ justifyContent: "flex-end" }}>
                                <button className="action-btn edit" onClick={() => openServiceModal(true, serv)}><Pencil size={14} /></button>
                                <button className="action-btn delete" onClick={() => deleteService(serv._id)}><Trash size={14} /></button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BOOKINGS / INQUIRIES VIEW */}
          {activeTab === "bookings" && (
            <div>
              <div className="admin-title-row">
                <div>
                  <h1 style={{ fontSize: "32px" }}>Cleaning Inquiries</h1>
                  <p style={{ color: "var(--neutral-gray)" }}>Manage booking requests and update follow-up status.</p>
                </div>
              </div>

              <div className="admin-table-card">
                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Client Details</th>
                        <th>Requested Service</th>
                        <th>Client Message</th>
                        <th>Submission Date</th>
                        <th>Status</th>
                        <th style={{ textAlign: "right" }}>Cycle Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: "center", padding: "40px 0", color: "var(--neutral-gray)" }}>
                            No cleaning inquiries logged in the database yet.
                          </td>
                        </tr>
                      ) : (
                        bookings.map((book) => (
                          <tr key={book._id}>
                            <td>
                              <div style={{ fontWeight: 700 }}>{book.customerName}</div>
                              <div style={{ fontSize: "12px", color: "var(--neutral-gray)" }}>{book.customerEmail}</div>
                              <div style={{ fontSize: "12px", color: "var(--neutral-gray)", fontWeight: 600 }}>{book.customerPhone}</div>
                            </td>
                            <td style={{ fontWeight: 600, color: "var(--primary-dark)" }}>{book.serviceName}</td>
                            <td>
                              <div style={{ fontSize: "13px", color: "var(--neutral-gray)", maxWidth: "250px" }}>
                                {book.message || "No instructions provided."}
                              </div>
                            </td>
                            <td>{new Date(book.createdAt || book.bookingDate).toLocaleDateString()}</td>
                            <td>
                              <span className={`status-pill ${book.status.toLowerCase()}`}>{book.status}</span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <button 
                                onClick={() => toggleBookingStatus(book._id, book.status)}
                                className="btn btn-outline"
                                style={{ padding: "6px 12px", fontSize: "12px" }}
                              >
                                Toggle Next
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ORDERS MANAGER */}
          {activeTab === "orders" && (
            <div>
              <div className="admin-title-row">
                <div>
                  <h1 style={{ fontSize: "32px" }}>E-Commerce Orders</h1>
                  <p style={{ color: "var(--neutral-gray)" }}>Track client purchases and delivery status.</p>
                </div>
              </div>

              <div className="admin-table-card">
                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Recipient</th>
                        <th>Address</th>
                        <th>Items Purchased</th>
                        <th>Order Value</th>
                        <th>Order Date</th>
                        <th>Status</th>
                        <th style={{ textAlign: "right" }}>Cycle Delivery</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: "center", padding: "40px 0", color: "var(--neutral-gray)" }}>
                            No product orders placed yet.
                          </td>
                        </tr>
                      ) : (
                        orders.map((ord) => (
                          <tr key={ord._id}>
                            <td>
                              <div style={{ fontWeight: 700 }}>{ord.customerName}</div>
                              <div style={{ fontSize: "12px", color: "var(--neutral-gray)" }}>{ord.customerEmail}</div>
                              <div style={{ fontSize: "12px", color: "var(--neutral-gray)", fontWeight: 600 }}>{ord.customerPhone}</div>
                            </td>
                            <td>
                              <div style={{ fontSize: "12px", maxWidth: "200px" }}>{ord.shippingAddress}</div>
                            </td>
                            <td>
                              <ul style={{ paddingLeft: "14px", fontSize: "12px", color: "var(--neutral-dark)" }}>
                                {(ord.items || []).map((item, i) => (
                                  <li key={i}>
                                    {item.name} <strong style={{ color: "var(--primary-accent)" }}>x{item.quantity}</strong>
                                  </li>
                                ))}
                              </ul>
                            </td>
                            <td style={{ fontWeight: 700 }}>₦{ord.totalAmount.toLocaleString()}</td>
                            <td>{new Date(ord.createdAt).toLocaleDateString()}</td>
                            <td>
                              <span className={`status-pill ${ord.status.toLowerCase()}`}>{ord.status}</span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <button 
                                onClick={() => toggleOrderStatus(ord._id, ord.status)}
                                className="btn btn-outline"
                                style={{ padding: "6px 12px", fontSize: "12px" }}
                              >
                                Advance State
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================== PRODUCT MODAL (ADD / EDIT) ==================== */}
      {productModal.open && (
        <div className="modal-overlay" onClick={() => setProductModal({ open: false, isEdit: false, data: null })}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setProductModal({ open: false, isEdit: false, data: null })}>
              <X size={18} />
            </button>

            <div className="modal-form-header">
              <h2>{productModal.isEdit ? "Edit Catalog Item" : "Add New Catalog Item"}</h2>
              <p style={{ color: "var(--neutral-gray)", fontSize: "14px", marginTop: "4px" }}>
                Fill in details below to manage inventory.
              </p>
            </div>

            <form onSubmit={handleProductSubmit} className="modal-form-body">
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Smart Smart Door Lock"
                  className="form-input"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Catalog Category *</label>
                <select 
                  className="form-input"
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                >
                  {CATEGORIES.slice(1).map((cat, i) => (
                    <option key={i} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Unit Price (₦) *</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    required
                    placeholder="99.99"
                    className="form-input"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Initial Stock *</label>
                  <input 
                    type="number" 
                    min="0"
                    required
                    placeholder="10"
                    className="form-input"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Product Description *</label>
                <textarea 
                  rows={3}
                  required
                  placeholder="Detailed specifications and highlights..."
                  className="form-input"
                  style={{ resize: "vertical", fontFamily: "inherit" }}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                ></textarea>
              </div>

              <div className="form-group" style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <input 
                  type="checkbox" 
                  id="featured" 
                  checked={productForm.featured}
                  onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                />
                <label htmlFor="featured" className="form-label" style={{ margin: 0, cursor: "pointer" }}>
                  Show on Homepage as Featured Item
                </label>
              </div>

              {/* Cloudinary Image selector */}
              <div className="form-group" style={{ borderTop: "1px solid var(--neutral-border)", paddingTop: "16px" }}>
                <label className="form-label">Product Image File *</label>
                <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                  <label className="btn btn-outline" style={{ cursor: "pointer", fontSize: "14px", padding: "10px 20px", display: "inline-flex", gap: "8px" }}>
                    <Upload size={16} /> Choose Image
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleImageUpload(e, "product")}
                      style={{ display: "none" }}
                    />
                  </label>
                  
                  {uploadingImage ? (
                    <span style={{ fontSize: "14px", color: "var(--neutral-gray)", display: "flex", gap: "6px", alignItems: "center" }}>
                      <span className="loading-spinner" style={{ width: "16px", height: "16px" }}></span> Uploading to Cloudinary...
                    </span>
                  ) : productForm.imageUrl ? (
                    <span style={{ fontSize: "13px", color: "var(--success)", display: "flex", gap: "4px", alignItems: "center", fontWeight: 600 }}>
                      ✓ Image Loaded Successfully
                    </span>
                  ) : (
                    <span style={{ fontSize: "13px", color: "var(--danger)" }}>No image selected (Required)</span>
                  )}
                </div>

                {productForm.imageUrl && (
                  <div style={{ marginTop: "12px" }}>
                    <img 
                      src={productForm.imageUrl} 
                      alt="Product Preview" 
                      style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "var(--border-radius-md)" }}
                    />
                  </div>
                )}
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: "100%", marginTop: "12px" }}
                disabled={submittingForm || !productForm.imageUrl}
              >
                {submittingForm ? "Submitting Item..." : productModal.isEdit ? "Update Catalog Product" : "Publish Product Listing"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== SERVICE MODAL (ADD / EDIT) ==================== */}
      {serviceModal.open && (
        <div className="modal-overlay" onClick={() => setServiceModal({ open: false, isEdit: false, data: null })}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setServiceModal({ open: false, isEdit: false, data: null })}>
              <X size={18} />
            </button>

            <div className="modal-form-header">
              <h2>{serviceModal.isEdit ? "Edit Cleaning Service" : "Add New Cleaning Service"}</h2>
              <p style={{ color: "var(--neutral-gray)", fontSize: "14px", marginTop: "4px" }}>
                Update core descriptions and benefit bullet points.
              </p>
            </div>

            <form onSubmit={handleServiceSubmit} className="modal-form-body">
              <div className="form-group">
                <label className="form-label">Service Title *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Upholstery Services"
                  className="form-input"
                  value={serviceForm.title}
                  onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Detailed Description *</label>
                <textarea 
                  rows={4}
                  required
                  placeholder="Tell clients details about what is included..."
                  className="form-input"
                  style={{ resize: "vertical", fontFamily: "inherit" }}
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                ></textarea>
              </div>

              <div className="form-group">
                <label className="form-label">Benefits / Key Bullet Points (Comma separated) *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Vacuum extraction, Stain treatment, Quick-dry"
                  className="form-input"
                  value={serviceForm.benefits}
                  onChange={(e) => setServiceForm({ ...serviceForm, benefits: e.target.value })}
                />
                <span style={{ fontSize: "12px", color: "var(--neutral-gray)", marginTop: "4px", display: "block" }}>
                  Provide key service highlights separated by commas.
                </span>
              </div>

              {/* Cloudinary Image selector */}
              <div className="form-group" style={{ borderTop: "1px solid var(--neutral-border)", paddingTop: "16px" }}>
                <label className="form-label">Service Banner Image *</label>
                <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                  <label className="btn btn-outline" style={{ cursor: "pointer", fontSize: "14px", padding: "10px 20px", display: "inline-flex", gap: "8px" }}>
                    <Upload size={16} /> Choose Image
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleImageUpload(e, "service")}
                      style={{ display: "none" }}
                    />
                  </label>
                  
                  {uploadingImage ? (
                    <span style={{ fontSize: "14px", color: "var(--neutral-gray)", display: "flex", gap: "6px", alignItems: "center" }}>
                      <span className="loading-spinner" style={{ width: "16px", height: "16px" }}></span> Uploading to Cloudinary...
                    </span>
                  ) : serviceForm.imageUrl ? (
                    <span style={{ fontSize: "13px", color: "var(--success)", display: "flex", gap: "4px", alignItems: "center", fontWeight: 600 }}>
                      ✓ Image Loaded Successfully
                    </span>
                  ) : (
                    <span style={{ fontSize: "13px", color: "var(--danger)" }}>No image selected (Required)</span>
                  )}
                </div>

                {serviceForm.imageUrl && (
                  <div style={{ marginTop: "12px" }}>
                    <img 
                      src={serviceForm.imageUrl} 
                      alt="Service Preview" 
                      style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "var(--border-radius-md)" }}
                    />
                  </div>
                )}
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: "100%", marginTop: "12px" }}
                disabled={submittingForm || !serviceForm.imageUrl}
              >
                {submittingForm ? "Submitting Service..." : serviceModal.isEdit ? "Update Service Details" : "Publish Cleaning Service"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
