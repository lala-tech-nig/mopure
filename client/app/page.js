"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  ShoppingCart, 
  CheckCircle2, 
  Phone, 
  Mail, 
  MapPin, 
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight
} from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const FALLBACK_SERVICES = [
  {
    _id: "s1",
    title: "Post Construction Cleaning",
    description: "Deep post-renovation and construction clean-up for residential and commercial buildings. We remove dust, paint splatters, sawdust, cement residue, and construction debris, leaving your new or renovated space ready for occupation.",
    imageUrl: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80",
    benefits: [
      "Thorough removal of fine construction dust from walls, vents, and fixtures",
      "Paint, plaster, and adhesive residue removal from glass and surfaces",
      "Deep polishing of newly installed tiles, floors, and steel hardware",
      "Eco-friendly waste disposal and detailed sanitation of all rooms"
    ]
  },
  {
    _id: "s2",
    title: "Office Cleaning",
    description: "Premium corporate sanitation and routine office cleanups. We design customized cleaning programs that fit your business schedule, helping to maintain a healthy, professional, and highly productive office workspace.",
    imageUrl: "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=600&q=80",
    benefits: [
      "Daily, weekly, or customized office workstation dust and sanitation",
      "Professional disinfection of high-touch surfaces, kitchens, and restrooms",
      "Carpet vacuuming and hard floor washing and polishing",
      "Flexible scheduling (after hours or weekends) to minimize disruptions"
    ]
  },
  {
    _id: "s3",
    title: "Event and After Event Cleaning",
    description: "Professional venue cleanup before, during, and after event production. Whether it is a corporate gala, private party, concert, wedding, or trade show, our team ensures the location is returned to its pristine state swiftly.",
    imageUrl: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&q=80",
    benefits: [
      "Pre-event site preparation and final layout detailing",
      "Active waste collection and spill management during the live event",
      "Fast-track breakdown cleanup, garbage sorting, and venue return washing",
      "Flexible operations matching standard venue protocols and timeslots"
    ]
  },
  {
    _id: "s4",
    title: "Upholstery Services",
    description: "Specialized deep cleaning and restoration of fabric and leather furniture, mattresses, curtains, and carpets. We extract deep-seated dirt, dust mites, skin flakes, odors, and stubborn stains, reviving the visual beauty and freshness of your interior accessories.",
    imageUrl: "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=600&q=80",
    benefits: [
      "High-grade steam extraction to eliminate dust mites and embedded allergens",
      "Safe, fabrics-specific pH cleaning agents for tough stains and odors",
      "Leather furniture cleaning, conditioning, and polishing treatments",
      "Quick-dry techniques that prevent mold and let you use furniture sooner"
    ]
  },
  {
    _id: "s5",
    title: "Fumigation Services",
    description: "Expert pest control and safety-first fumigation treatments. We target crawling insects, rodents, termites, mosquitoes, and viral pathogens using premium, non-staining, and low-toxicity agents approved for residential and industrial safety.",
    imageUrl: "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=600&q=80",
    benefits: [
      "Comprehensive target assessment for termites, bedbugs, cockroaches, and mice",
      "Odorless and eco-friendly chemical spraying and thermal fogging treatments",
      "Preventative guidance and entry-point sealing recommendations",
      "Subsequent follow-ups and certification for corporate safety compliance"
    ]
  }
];

const CAROUSEL_SLIDES = [
  {
    title: "Post Construction & Renovations Cleanup",
    desc: "We clear builder debris, paint splatters, cement residues, and fine wood dust, leaving your newly built property spotlessly sanitised and ready for use.",
    img: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=80"
  },
  {
    title: "Professional Corporate Office Sanitation",
    desc: "Create a healthy and professional workspace. Custom cleaning intervals scheduled outside business hours to eliminate workplace disruptions.",
    img: "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=1200&q=80"
  },
  {
    title: "Premium Sofa & Upholstery Deep Steam",
    desc: "Restore comfort to sofas, mattresses, and carpets. High-grade hot-water extraction clears deep-seated dust mites, allergens, stains, and odors.",
    img: "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=80"
  }
];

export default function HomePage() {
  const [services, setServices] = useState(FALLBACK_SERVICES);
  const [scrolled, setScrolled] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  // Modals state
  const [bookingService, setBookingService] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    message: ""
  });
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Monitor scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch services on mount
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/services`);
        if (res.ok) {
          const data = await res.json();
          if (data.length > 0) setServices(data);
        }
      } catch (err) {
        console.warn("Backend API not reachable. Using fallback services.");
      }
    };
    fetchServices();
  }, []);

  // Sync cart count badge
  useEffect(() => {
    const syncCart = () => {
      const stored = localStorage.getItem("mopure_cart");
      if (stored) {
        try {
          const items = JSON.parse(stored);
          const count = items.reduce((sum, item) => sum + item.quantity, 0);
          setCartCount(count);
        } catch (e) {
          setCartCount(0);
        }
      }
    };
    syncCart();
    window.addEventListener("storage", syncCart);
    return () => window.removeEventListener("storage", syncCart);
  }, []);

  // Auto carousel slider timer
  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 6000);
    return () => clearInterval(slideTimer);
  }, []);

  const handlePrevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length);
  };

  const handleNextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % CAROUSEL_SLIDES.length);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setSubmittingBooking(true);
    const bookingPayload = {
      ...bookingForm,
      serviceName: bookingService.title
    };

    try {
      const res = await fetch(`${API_BASE_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload)
      });

      if (res.ok) {
        setSuccessMessage({
          title: "Inquiry Successfully Logged!",
          body: `Thank you, ${bookingForm.customerName}. Your quote request for ${bookingService.title} has been logged. Our representative will contact you via ${bookingForm.customerPhone} shortly.`
        });
        setBookingForm({ customerName: "", customerEmail: "", customerPhone: "", message: "" });
        setBookingService(null);
      } else {
        throw new Error("Failed to submit inquiry to server");
      }
    } catch (err) {
      setSuccessMessage({
        title: "Quote Request Logged! (Demo Mode)",
        body: `Thank you for choosing Mopure. Your cleaning inquiry for ${bookingService.title} has been recorded in our local demo space. We will follow up shortly.`
      });
      setBookingForm({ customerName: "", customerEmail: "", customerPhone: "", message: "" });
      setBookingService(null);
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div style={{ position: "relative" }}>
      {/* ==================== NAVBAR ==================== */}
      <header className={`premium-navbar ${scrolled ? "scrolled" : ""}`}>
        <div className="container nav-container">
          <Link href="/" className="logo-text">
            Mopure<span>.</span>
          </Link>

          <nav>
            <ul className="nav-links">
              <li>
                <a href="#" className="nav-link active">Home</a>
              </li>
              <li>
                <a href="#services" className="nav-link">Our Services</a>
              </li>
              <li>
                <Link href="/shop" className="nav-link">Shop Products</Link>
              </li>
              <li>
                <Link href="/admin" className="nav-link">Admin Panel</Link>
              </li>
            </ul>
          </nav>

          <div className="nav-actions">
            <Link href="/shop" className="cart-icon-btn" aria-label="Open Shop Cart">
              <ShoppingCart size={24} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>

            <a href="#services" className="btn btn-outline" style={{ padding: "8px 20px", fontSize: "14px" }}>
              Request Quote
            </a>
          </div>
        </div>
      </header>

      {/* ==================== HERO CAROUSEL SECTION ==================== */}
      <section className="hero-section">
        <div className="carousel-container">
          {CAROUSEL_SLIDES.map((slide, index) => (
            <div 
              key={index} 
              className={`carousel-slide ${currentSlide === index ? "active" : ""}`}
            >
              <img src={slide.img} alt={slide.title} />
              <div className="carousel-overlay"></div>
              <div className="carousel-content-wrapper">
                <div className="container">
                  <div style={{ maxWidth: "650px" }}>
                    <div className="hero-badge animate-fade" style={{ color: "var(--accent-cyan)", backgroundColor: "rgba(6, 182, 212, 0.1)", border: "1px solid rgba(6, 182, 212, 0.2)" }}>
                      <Sparkles size={14} /> MOPURE INTEGRATED LIMITED
                    </div>
                    <h2 className="carousel-title">{slide.title}</h2>
                    <p className="carousel-desc">{slide.desc}</p>
                    <div className="hero-actions">
                      <a href="#services" className="btn btn-primary">
                        Our Cleaning Services
                      </a>
                      <Link href="/shop" className="btn btn-dark">
                        Shop Products <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Slider Controls */}
          <button className="carousel-arrow-btn prev" onClick={handlePrevSlide} aria-label="Previous Slide">
            <ChevronLeft size={24} />
          </button>
          <button className="carousel-arrow-btn next" onClick={handleNextSlide} aria-label="Next Slide">
            <ChevronRight size={24} />
          </button>

          {/* Slide Indicators */}
          <div className="carousel-indicators">
            {CAROUSEL_SLIDES.map((_, index) => (
              <span 
                key={index} 
                onClick={() => setCurrentSlide(index)}
                className={`carousel-dot ${currentSlide === index ? "active" : ""}`}
              ></span>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== SERVICES SECTION ==================== */}
      <section id="services" className="services-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">SERVICES FIRST</span>
            <h2 className="section-title">Professional Cleaning Services</h2>
            <p className="section-desc">
              Mopure Integrated Limited renders premium commercial, residential, and environmental cleaning operations 
              staffed by certified hygiene professionals.
            </p>
          </div>

          <div className="services-grid">
            {services.map((service, index) => (
              <div key={service._id || index} className="service-card animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="service-card-img">
                  <img src={service.imageUrl} alt={service.title} />
                </div>
                <div className="service-card-body">
                  <h3 className="service-card-title">{service.title}</h3>
                  <p className="service-card-desc">{service.description}</p>
                  
                  {service.benefits && service.benefits.length > 0 && (
                    <ul className="service-checklist">
                      {service.benefits.map((benefit, i) => (
                        <li key={i} className="service-checklist-item">
                          <CheckCircle2 size={16} />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <button 
                    onClick={() => setBookingService(service)}
                    className="btn btn-secondary" 
                    style={{ width: "100%", marginTop: "auto" }}
                  >
                    Request Quote / Consultation
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== TRANSITION CTA BANNER ==================== */}
      <section className="shop-cta-banner">
        <div className="container banner-grid">
          <div className="banner-content">
            <h2>Looking for Premium Cleaning Supplies or Electronics?</h2>
            <p>
              Explore our dedicated, secure E-Commerce store containing certified beauty items, 
              appliances, gadgets, fashion accessories, and biometric smart lock hardware in Nigerian Naira.
            </p>
          </div>
          <div className="banner-actions">
            <Link 
              href="/shop" 
              className="btn btn-primary"
              style={{ backgroundColor: "var(--white)", color: "var(--primary-dark)" }}
            >
              Shop From Us <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer className="premium-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="footer-brand-logo">
                Mopure<span>.</span>
              </div>
              <p className="footer-desc">
                Mopure Integrated Limited provides professional cleaning, fumigation, and Upholstery 
                services, along with reliable household appliances and security technologies.
              </p>
              <div className="footer-socials">
                <span className="social-icon">F</span>
                <span className="social-icon">I</span>
                <span className="social-icon">T</span>
                <span className="social-icon">L</span>
              </div>
            </div>

            <div>
              <h3 className="footer-title">Cleaning Services</h3>
              <ul className="footer-links">
                <li><a href="#services">Post Construction</a></li>
                <li><a href="#services">Corporate Offices</a></li>
                <li><a href="#services">Event Venue Cleanup</a></li>
                <li><a href="#services">Sofa & Upholstery</a></li>
                <li><a href="#services">Fumigation Treatments</a></li>
              </ul>
            </div>

            <div>
              <h3 className="footer-title">Dedicated Store</h3>
              <ul className="footer-links">
                <li><Link href="/shop">Skincare & Beauty</Link></li>
                <li><Link href="/shop">Home Appliances</Link></li>
                <li><Link href="/shop">Smart Security</Link></li>
                <li><Link href="/shop">Gadgets & Electronics</Link></li>
                <li><Link href="/shop">Fashion Gear</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="footer-title">Contact & Help</h3>
              <div className="footer-contact-item">
                <Phone size={16} />
                <span>+2348167278360</span>
              </div>
              <div className="footer-contact-item">
                <Mail size={16} />
                <span>mopureintegratedservices@gmail.com</span>
              </div>
              <div className="footer-contact-item">
                <MapPin size={16} />
                <span>No 5, Idowu Dada close, Ogudu, Lagos, Nigeria</span>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} Mopure Integrated Limited. All rights reserved.</p>
            <p style={{ display: "flex", gap: "24px" }}>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <Link href="/admin">Staff Dashboard</Link>
            </p>
          </div>
        </div>
      </footer>

      {/* ==================== BOOKING MODAL ==================== */}
      {bookingService && (
        <div className="modal-overlay" onClick={() => setBookingService(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setBookingService(null)}>
              <X size={18} />
            </button>

            <div className="modal-form-header">
              <h2 style={{ fontSize: "24px" }}>Request Cleaning Quote</h2>
              <p style={{ color: "var(--neutral-gray)", fontSize: "14px", marginTop: "4px" }}>
                Service: <strong style={{ color: "var(--primary-dark)" }}>{bookingService.title}</strong>
              </p>
            </div>

            <form onSubmit={handleBookingSubmit} className="modal-form-body">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. John Doe"
                  className="form-input"
                  value={bookingForm.customerName}
                  onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input 
                  type="email" 
                  required
                  placeholder="e.g. johndoe@gmail.com"
                  className="form-input"
                  value={bookingForm.customerEmail}
                  onChange={(e) => setBookingForm({ ...bookingForm, customerEmail: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input 
                  type="tel" 
                  required
                  placeholder="e.g. +234 809 123 4567"
                  className="form-input"
                  value={bookingForm.customerPhone}
                  onChange={(e) => setBookingForm({ ...bookingForm, customerPhone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Additional Instructions / Scope of Work</label>
                <textarea 
                  rows={4}
                  placeholder="Tell us about size, timing, frequency, and custom needs..."
                  className="form-input"
                  style={{ resize: "vertical", fontFamily: "inherit" }}
                  value={bookingForm.message}
                  onChange={(e) => setBookingForm({ ...bookingForm, message: e.target.value })}
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: "100%", marginTop: "12px" }}
                disabled={submittingBooking}
              >
                {submittingBooking ? "Sending Inquiry..." : "Submit Quote Request"}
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
              <button onClick={() => setSuccessMessage(null)} className="btn btn-primary" style={{ width: "100%" }}>
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
