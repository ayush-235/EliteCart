import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="footer-brand">
              <img src="/logo.png" alt="EliteCart" style={{width:36,height:36,borderRadius:8}} />
              <span>EliteCart</span>
            </div>
            <p className="footer-desc">Your premium destination for curated, high-quality products. Shop with confidence and style.</p>
            <div className="footer-social">
              <a href="#" aria-label="Twitter"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg></a>
              <a href="#" aria-label="Instagram"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a>
              <a href="#" aria-label="GitHub"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 12 0z"/></svg></a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <Link to="/">Home</Link>
            <Link to="/?category=Electronics">Electronics</Link>
            <Link to="/?category=Fashion">Fashion</Link>
            <Link to="/?category=Beauty">Beauty</Link>
          </div>

          <div className="footer-col">
            <h4>Customer Service</h4>
            <Link to="/orders">Track Order</Link>
            <Link to="/profile">My Account</Link>
            <Link to="/cart">Shopping Cart</Link>
            <Link to="/wishlist">Wishlist</Link>
          </div>

          <div className="footer-col">
            <h4>Contact Us</h4>
            <p>📧 support@elitecart.com</p>
            <p>📞 +1 (555) 123-4567</p>
            <p>📍 San Francisco, CA</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} EliteCart. All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>
      </div>

      <style>{`
        .footer {
          background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e1b4b 100%);
          color: rgba(255,255,255,.8); padding: 60px 0 0; margin-top: 80px;
        }
        .footer-grid {
          display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr; gap: 40px;
        }
        .footer-brand {
          display: flex; align-items: center; gap: 10px;
          font-family: var(--font-heading); font-weight: 800; font-size: 22px;
          color: white; margin-bottom: 12px;
        }
        .footer-desc { font-size: 14px; line-height: 1.7; opacity: .7; margin-bottom: 16px; }
        .footer-social { display: flex; gap: 12px; }
        .footer-social a {
          width: 36px; height: 36px; border-radius: 50%;
          background: rgba(255,255,255,.1); display: flex;
          align-items: center; justify-content: center;
          color: rgba(255,255,255,.7); transition: all var(--transition-fast);
        }
        .footer-social a:hover { background: var(--primary); color: white; transform: translateY(-2px); }
        .footer-col h4 { color: white; font-size: 15px; margin-bottom: 16px; font-family: var(--font-heading); }
        .footer-col a, .footer-col p {
          display: block; font-size: 14px; padding: 4px 0;
          opacity: .7; transition: opacity var(--transition-fast);
        }
        .footer-col a:hover { opacity: 1; }
        .footer-bottom {
          display: flex; justify-content: space-between; align-items: center;
          padding: 24px 0; margin-top: 48px;
          border-top: 1px solid rgba(255,255,255,.1); font-size: 13px; opacity: .6;
        }
        .footer-bottom-links { display: flex; gap: 24px; }
        .footer-bottom-links a:hover { opacity: 1; }
        @media (max-width: 768px) {
          .footer-grid { grid-template-columns: 1fr 1fr; gap: 32px; }
          .footer-bottom { flex-direction: column; gap: 12px; text-align: center; }
        }
        @media (max-width: 480px) { .footer-grid { grid-template-columns: 1fr; } }
      `}</style>
    </footer>
  );
}
