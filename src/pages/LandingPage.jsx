import { Link } from 'react-router-dom';
import { Activity, Heart, Shield, Video, ArrowRight, MapPin, Phone, Mail } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-logo">
          <Activity size={28} />
          MediCore
        </div>
        <div className="landing-nav-links">
          <Link to="/login" className="btn btn-ghost">Doctor Login</Link>
          <Link to="/book" className="btn btn-primary">Book Now</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="landing-hero" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=2000&auto=format&fit=crop)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="landing-hero-overlay"></div>
        <div className="landing-hero-content">
          <div className="hero-badge">
            Modern Healthcare, Simplified.
          </div>
          <h1 className="hero-title">
            Your Health, Our <span className="text-gradient">Priority</span>
          </h1>
          <p className="hero-subtitle">
            Experience world-class healthcare from the comfort of your home. Book appointments, consult via video, and receive instant digital prescriptions.
          </p>
          
          <div className="hero-actions">
            <Link to="/book" className="btn btn-primary btn-lg flex items-center gap-2">
              Book an Appointment <ArrowRight size={20} />
            </Link>
            <a href="#services" className="btn btn-outline btn-lg bg-white-blur">
              Our Services
            </a>
          </div>
        </div>
      </main>

      {/* Services Section */}
      <section id="services" className="landing-services">
        <div className="landing-container">
          <div className="section-header">
            <h2>Comprehensive Care Options</h2>
            <p>Tailored healthcare solutions to meet your specific needs.</p>
          </div>

          <div className="services-grid">
            {/* Service 1 */}
            <div className="service-card">
              <div className="service-icon bg-primary-light text-primary">
                <Video size={24} />
              </div>
              <h3>Virtual Consultations</h3>
              <p>Connect with our doctors instantly through high-quality secure video calls from anywhere in the world.</p>
            </div>

            {/* Service 3 */}
            <Link to="/book" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="service-card cursor-pointer hover:shadow-lg transition-shadow">
                <div className="service-icon bg-warning-light text-warning">
                  <Heart size={24} />
                </div>
                <h3>Specialized Care</h3>
                <p>Access to expert advice for chronic conditions, diet & nutrition plans, and general wellness follow-ups.</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="landing-cta">
        <div className="landing-container text-center">
          <h2>Ready to prioritize your health?</h2>
          <p>
            Join hundreds of patients who have already experienced the future of healthcare. Booking takes less than 30 seconds.
          </p>
          <Link to="/book" className="btn btn-primary btn-lg mt-4">
            Schedule Your Visit Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="landing-logo mb-4">
                <Activity size={28} />
                MediCore
              </div>
              <p className="footer-desc">
                Providing accessible, high-quality virtual healthcare for everyone. Your wellness journey starts here.
              </p>
              <div className="footer-socials">
                <a href="#">FB</a>
                <a href="#">TW</a>
                <a href="#">IG</a>
              </div>
            </div>
            
            <div className="footer-links">
              <h3>Quick Links</h3>
              <ul>
                <li><a href="#services">Our Services</a></li>
                <li><Link to="/book">Book Appointment</Link></li>
                <li><Link to="/login">Doctor Portal</Link></li>
                <li><a href="#">Privacy Policy</a></li>
              </ul>
            </div>

            <div className="footer-contact">
              <h3>Contact Us</h3>
              <ul>
                <li><MapPin size={16} /> 123 Health Avenue, Medical District, NY 10001</li>
                <li><Phone size={16} /> +1 (555) 123-4567</li>
                <li><Mail size={16} /> support@medicore.com</li>
              </ul>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} MediCore Healthcare. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
