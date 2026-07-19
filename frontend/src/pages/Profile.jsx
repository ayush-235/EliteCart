import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Profile() {
  const { user, deleteAddress, addAddress, logout } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ label: '', fullName: '', phone: '', street: '', city: '', state: '', zip: '' });

  if (!user) { navigate('/login'); return null; }

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addAddress(form);
      setShowForm(false);
      setForm({ label: '', fullName: '', phone: '', street: '', city: '', state: '', zip: '' });
      showToast('Address added!');
    } catch (err) { showToast(err.message, 'error'); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAddress(id);
      showToast('Address removed');
    } catch (err) { showToast(err.message, 'error'); }
  };

  return (
    <div className="page">
      <div className="container" style={{maxWidth:800}}>
        <div className="page-header animate-fadeIn">
          <h1>My Profile</h1>
        </div>

        {/* Profile Card */}
        <div className="card card-static profile-card animate-slideUp">
          <div className="p-lg flex items-center gap-lg">
            <div className="profile-avatar">{user.name.charAt(0).toUpperCase()}</div>
            <div style={{flex:1}}>
              <h2 style={{fontSize:22,marginBottom:4}}>{user.name}</h2>
              <p className="text-secondary">{user.email}</p>
              <span className="badge badge-primary" style={{marginTop:6}}>{user.role === 'seller' ? '🏪 Seller' : '🛒 Customer'}</span>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-3 animate-fadeIn" style={{margin:'24px 0'}}>
          <Link to="/orders" className="card quick-link-card">
            <div className="p-md text-center">
              <span style={{fontSize:28,display:'block',marginBottom:8}}>📦</span>
              <strong>My Orders</strong>
            </div>
          </Link>
          <Link to="/wishlist" className="card quick-link-card">
            <div className="p-md text-center">
              <span style={{fontSize:28,display:'block',marginBottom:8}}>❤️</span>
              <strong>Wishlist</strong>
            </div>
          </Link>
          <Link to="/cart" className="card quick-link-card">
            <div className="p-md text-center">
              <span style={{fontSize:28,display:'block',marginBottom:8}}>🛒</span>
              <strong>Cart</strong>
            </div>
          </Link>
        </div>

        {/* Addresses */}
        <div className="animate-fadeIn">
          <div className="flex justify-between items-center" style={{marginBottom:16}}>
            <h2 style={{fontSize:20}}>Saved Addresses</h2>
            <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
              + Add Address
            </button>
          </div>

          {user.addresses?.length === 0 && (
            <div className="card card-static p-lg text-center">
              <p className="text-muted">No saved addresses. Add one for faster checkout!</p>
            </div>
          )}

          <div className="grid grid-2" style={{gap:12}}>
            {user.addresses?.map(addr => (
              <div key={addr.id} className="card card-static">
                <div className="p-md">
                  <div className="flex justify-between items-center mb-sm">
                    <span className="badge badge-primary">{addr.label}</span>
                    <button className="btn btn-ghost btn-sm text-error" onClick={() => handleDelete(addr.id)}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                  <strong style={{fontSize:14}}>{addr.fullName}</strong>
                  <p className="text-sm text-secondary" style={{marginTop:4}}>{addr.street}</p>
                  <p className="text-sm text-secondary">{addr.city}, {addr.state} {addr.zip}</p>
                  <p className="text-sm text-muted" style={{marginTop:4}}>📞 {addr.phone}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Logout */}
        <div style={{marginTop:32,textAlign:'center'}}>
          <button className="btn btn-outline" onClick={() => { logout(); navigate('/'); }}>
            Logout
          </button>
        </div>

        {/* Add Address Modal */}
        {showForm && (
          <div className="overlay" onClick={() => setShowForm(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header"><h3>Add New Address</h3><button onClick={() => setShowForm(false)}>✕</button></div>
              <form onSubmit={handleAdd}>
                <div className="modal-body" style={{display:'flex',flexDirection:'column',gap:14}}>
                  <div className="input-group"><label>Label</label><input required placeholder="Home, Office..." value={form.label} onChange={e => setForm({...form, label: e.target.value})} /></div>
                  <div className="input-group"><label>Full Name</label><input required placeholder="John Doe" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} /></div>
                  <div className="input-group"><label>Phone</label><input required placeholder="+1 555-0123" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
                  <div className="input-group"><label>Street Address</label><input required placeholder="123 Main St" value={form.street} onChange={e => setForm({...form, street: e.target.value})} /></div>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                    <div className="input-group"><label>City</label><input required value={form.city} onChange={e => setForm({...form, city: e.target.value})} /></div>
                    <div className="input-group"><label>State</label><input required value={form.state} onChange={e => setForm({...form, state: e.target.value})} /></div>
                  </div>
                  <div className="input-group"><label>ZIP Code</label><input required value={form.zip} onChange={e => setForm({...form, zip: e.target.value})} /></div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Address</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .profile-card { margin-bottom: 8px; }
        .profile-avatar {
          width: 72px; height: 72px; border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--primary-light));
          color: white; display: flex; align-items: center; justify-content: center;
          font-weight: 800; font-size: 28px; font-family: var(--font-heading); flex-shrink: 0;
        }
        .quick-link-card { cursor: pointer; text-align: center; }
        .quick-link-card:hover { border-color: var(--primary); }
        .quick-link-card strong { font-size: 14px; }
      `}</style>
    </div>
  );
}
