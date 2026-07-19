import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount, wishlistItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [showMobile, setShowMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setShowMobile(false); setShowMenu(false); }, [location]);

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <>
      <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <div className="container navbar-inner">
          <Link to="/" className="navbar-brand">
            <img src="/logo.png" alt="EliteCart" className="navbar-logo" />
            <span className="navbar-brand-text">EliteCart</span>
          </Link>

          <form className="navbar-search" onSubmit={handleSearch}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          <div className="navbar-actions">
            <Link to="/wishlist" className="navbar-action-btn" title="Wishlist">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              {wishlistItems.length > 0 && <span className="badge-count">{wishlistItems.length}</span>}
            </Link>

            <Link to="/cart" className="navbar-action-btn" title="Cart">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
            </Link>

            {user ? (
              <div className="navbar-user" ref={menuRef}>
                <button className="navbar-user-btn" onClick={() => setShowMenu(!showMenu)}>
                  <div className="navbar-avatar">{user.name.charAt(0).toUpperCase()}</div>
                  <span className="navbar-user-name">{user.name.split(' ')[0]}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 9l6 6 6-6"/></svg>
                </button>
                {showMenu && (
                  <div className="navbar-dropdown animate-slideDown">
                    <div className="navbar-dropdown-header">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                      <span className="badge badge-primary" style={{marginTop: 4}}>{user.role}</span>
                    </div>
                    <div className="navbar-dropdown-divider" />
                    <Link to="/profile" className="navbar-dropdown-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                      My Profile
                    </Link>
                    <Link to="/orders" className="navbar-dropdown-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                      My Orders
                    </Link>
                    {user.role === 'seller' && (
                      <Link to="/seller" className="navbar-dropdown-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                        Seller Dashboard
                      </Link>
                    )}
                    <div className="navbar-dropdown-divider" />
                    <button className="navbar-dropdown-item text-error" onClick={() => { logout(); navigate('/'); }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
            )}
          </div>

          <button className="navbar-mobile-toggle" onClick={() => setShowMobile(!showMobile)}>
            {showMobile ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {showMobile && (
        <div className="mobile-overlay" onClick={() => setShowMobile(false)}>
          <div className="mobile-menu animate-slideIn" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-menu-header">
              <img src="/logo.png" alt="EliteCart" style={{width: 36, height: 36, borderRadius: 8}} />
              <span style={{fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 20}}>EliteCart</span>
            </div>
            <form className="mobile-search" onSubmit={(e) => { handleSearch(e); setShowMobile(false); }}>
              <input type="search" placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </form>
            <nav className="mobile-nav">
              <Link to="/" className="mobile-nav-item">🏠 Home</Link>
              <Link to="/wishlist" className="mobile-nav-item">❤️ Wishlist ({wishlistItems.length})</Link>
              <Link to="/cart" className="mobile-nav-item">🛒 Cart ({cartCount})</Link>
              {user && <Link to="/orders" className="mobile-nav-item">📦 My Orders</Link>}
              {user && <Link to="/profile" className="mobile-nav-item">👤 Profile</Link>}
              {user?.role === 'seller' && <Link to="/seller" className="mobile-nav-item">📊 Seller Dashboard</Link>}
            </nav>
            <div style={{marginTop: 'auto', padding: '16px 0'}}>
              {user ? (
                <button className="btn btn-outline btn-block" onClick={() => { logout(); navigate('/'); setShowMobile(false); }}>Logout</button>
              ) : (
                <Link to="/login" className="btn btn-primary btn-block">Sign In</Link>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .navbar {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          height: var(--nav-height);
          background: rgba(255,255,255,.82);
          backdrop-filter: blur(16px) saturate(180%);
          -webkit-backdrop-filter: blur(16px) saturate(180%);
          border-bottom: 1px solid rgba(226,232,240,.6);
          transition: all var(--transition-normal);
        }
        .navbar-scrolled {
          box-shadow: 0 1px 12px rgba(0,0,0,.06);
          background: rgba(255,255,255,.92);
        }
        .navbar-inner {
          display: flex; align-items: center; height: 100%; gap: 24px;
        }
        .navbar-brand {
          display: flex; align-items: center; gap: 10px; flex-shrink: 0;
        }
        .navbar-logo { width: 38px; height: 38px; border-radius: 10px; object-fit: cover; }
        .navbar-brand-text {
          font-family: var(--font-heading); font-weight: 800; font-size: 22px;
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .navbar-search {
          flex: 1; max-width: 480px; position: relative;
          display: flex; align-items: center;
        }
        .navbar-search svg {
          position: absolute; left: 14px; color: var(--text-muted); pointer-events: none;
        }
        .navbar-search input {
          width: 100%; padding: 10px 16px 10px 42px;
          border: 1.5px solid var(--border); border-radius: var(--radius-full);
          background: var(--bg); font-size: 14px; transition: all var(--transition-fast);
        }
        .navbar-search input:focus {
          border-color: var(--primary); background: var(--surface);
          box-shadow: 0 0 0 3px var(--primary-100);
        }
        .navbar-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
        .navbar-action-btn {
          position: relative; width: 42px; height: 42px;
          display: flex; align-items: center; justify-content: center;
          border-radius: var(--radius-md); color: var(--text-secondary);
          transition: all var(--transition-fast);
        }
        .navbar-action-btn:hover { background: var(--bg-alt); color: var(--primary); }
        .badge-count {
          position: absolute; top: 2px; right: 2px;
          min-width: 18px; height: 18px; padding: 0 5px;
          background: var(--primary); color: white;
          font-size: 11px; font-weight: 700;
          border-radius: var(--radius-full);
          display: flex; align-items: center; justify-content: center;
          animation: bounceIn .3s ease;
        }
        .navbar-user { position: relative; }
        .navbar-user-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 12px 6px 6px; border-radius: var(--radius-full);
          transition: all var(--transition-fast);
        }
        .navbar-user-btn:hover { background: var(--bg-alt); }
        .navbar-avatar {
          width: 32px; height: 32px; border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--primary-light));
          color: white; display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 14px;
        }
        .navbar-user-name { font-weight: 600; font-size: 14px; color: var(--text); }
        .navbar-dropdown {
          position: absolute; top: calc(100% + 8px); right: 0;
          width: 260px; background: var(--surface);
          border-radius: var(--radius-lg); box-shadow: var(--shadow-xl);
          border: 1px solid var(--border-light); overflow: hidden;
          z-index: 200;
        }
        .navbar-dropdown-header {
          padding: 16px; display: flex; flex-direction: column;
        }
        .navbar-dropdown-header strong { font-size: 15px; }
        .navbar-dropdown-header span { font-size: 12px; color: var(--text-muted); }
        .navbar-dropdown-divider { height: 1px; background: var(--border-light); }
        .navbar-dropdown-item {
          display: flex; align-items: center; gap: 10px;
          padding: 11px 16px; font-size: 14px; font-weight: 500;
          color: var(--text-secondary); transition: all var(--transition-fast);
          width: 100%; text-align: left;
        }
        .navbar-dropdown-item:hover { background: var(--bg-alt); color: var(--text); }
        .navbar-mobile-toggle {
          display: none; width: 42px; height: 42px;
          align-items: center; justify-content: center;
          border-radius: var(--radius-md); color: var(--text);
        }
        .navbar-mobile-toggle:hover { background: var(--bg-alt); }
        @media (max-width: 768px) {
          .navbar-search { display: none; }
          .navbar-actions { display: none; }
          .navbar-mobile-toggle { display: flex; margin-left: auto; }
        }
        .mobile-overlay {
          position: fixed; inset: 0; background: rgba(15,23,42,.4);
          backdrop-filter: blur(4px); z-index: 200;
        }
        .mobile-menu {
          position: absolute; top: 0; right: 0; bottom: 0;
          width: 300px; max-width: 85vw; background: var(--surface);
          padding: 24px; display: flex; flex-direction: column;
          box-shadow: var(--shadow-2xl);
          animation: slideFromRight .3s ease;
        }
        @keyframes slideFromRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .mobile-menu-header { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
        .mobile-search { margin-bottom: 16px; }
        .mobile-search input {
          width: 100%; padding: 12px 16px; border: 1.5px solid var(--border);
          border-radius: var(--radius-md); font-size: 14px;
        }
        .mobile-nav { display: flex; flex-direction: column; gap: 4px; }
        .mobile-nav-item {
          padding: 12px 16px; border-radius: var(--radius-md);
          font-weight: 500; font-size: 15px; transition: background var(--transition-fast);
        }
        .mobile-nav-item:hover { background: var(--bg-alt); }
        @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        .animate-slideDown { animation: slideDown .2s ease; }
        @keyframes slideDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slideIn { animation: slideIn .3s ease; }
      `}</style>
    </>
  );
}
