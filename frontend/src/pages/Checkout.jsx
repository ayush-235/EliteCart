import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { user, token, addAddress } = useAuth();
  const { cartItems, cartTotal, clearCart, showToast } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({ label: '', fullName: '', phone: '', street: '', city: '', state: '', zip: '' });
  const [orderPlaced, setOrderPlaced] = useState(false);

  const shipping = cartTotal >= 999 ? 0 : 99;
  const tax = cartTotal * 0.18;
  const total = cartTotal + shipping + tax;

  useEffect(() => {
    if (!user) navigate('/login');
    if (cartItems.length === 0 && !orderPlaced) navigate('/cart');
  }, [user, cartItems, navigate, orderPlaced]);

  useEffect(() => {
    if (user?.addresses?.length > 0 && !selectedAddress) {
      setSelectedAddress(user.addresses[0]);
    }
  }, [user]);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const addresses = await addAddress(addressForm);
      setSelectedAddress(addresses[addresses.length - 1]);
      setShowAddressForm(false);
      setAddressForm({ label: '', fullName: '', phone: '', street: '', city: '', state: '', zip: '' });
      showToast('Address added!');
    } catch (err) { showToast(err.message, 'error'); }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { showToast('Please select an address', 'error'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          items: cartItems.map(i => ({ productId: i.id, quantity: i.quantity })),
          shippingAddress: selectedAddress,
          paymentMethod
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setOrderPlaced(true);
      clearCart();
      showToast('Order placed successfully! 🎉');
      setTimeout(() => navigate('/orders'), 2500);
    } catch (err) { showToast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  if (orderPlaced) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state animate-scaleIn">
            <div style={{width:80,height:80,borderRadius:'50%',background:'var(--success-light)',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:20}}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
            </div>
            <h3>Order Placed Successfully! 🎉</h3>
            <p>Thank you for your purchase. Redirecting to your orders...</p>
            <div className="spinner" style={{marginTop:16}} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container" style={{maxWidth:860}}>
        <div className="page-header animate-fadeIn">
          <h1>Checkout</h1>
        </div>

        {/* Steps */}
        <div className="steps animate-fadeIn">
          <div className={`step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
            <span className="step-number">{step > 1 ? '✓' : '1'}</span>
            <span>Address</span>
          </div>
          <div className={`step-line ${step > 1 ? 'active' : ''}`} />
          <div className={`step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
            <span className="step-number">{step > 2 ? '✓' : '2'}</span>
            <span>Payment</span>
          </div>
          <div className={`step-line ${step > 2 ? 'active' : ''}`} />
          <div className={`step ${step >= 3 ? 'active' : ''}`}>
            <span className="step-number">3</span>
            <span>Review</span>
          </div>
        </div>

        {/* Step 1: Address */}
        {step === 1 && (
          <div className="checkout-step animate-slideUp">
            <h2 style={{marginBottom:20}}>Select Shipping Address</h2>
            <div className="address-grid">
              {user?.addresses?.map(addr => (
                <div key={addr.id}
                  className={`address-card card card-static ${selectedAddress?.id === addr.id ? 'address-selected' : ''}`}
                  onClick={() => setSelectedAddress(addr)}>
                  <div className="p-md">
                    <div className="flex justify-between items-center mb-sm">
                      <span className="badge badge-primary">{addr.label}</span>
                      {selectedAddress?.id === addr.id && <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--primary)" stroke="white" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>}
                    </div>
                    <strong>{addr.fullName}</strong>
                    <p className="text-sm text-secondary">{addr.street}</p>
                    <p className="text-sm text-secondary">{addr.city}, {addr.state} {addr.zip}</p>
                    <p className="text-sm text-muted">📞 {addr.phone}</p>
                  </div>
                </div>
              ))}
              <button className="address-card address-add card card-static" onClick={() => setShowAddressForm(true)}>
                <div className="p-md" style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'100%',gap:8}}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  <span className="text-muted text-sm font-bold">Add New Address</span>
                </div>
              </button>
            </div>

            {showAddressForm && (
              <div className="overlay" onClick={() => setShowAddressForm(false)}>
                <div className="modal" onClick={e => e.stopPropagation()}>
                  <div className="modal-header"><h3>Add New Address</h3><button onClick={() => setShowAddressForm(false)}>✕</button></div>
                  <form onSubmit={handleAddAddress}>
                    <div className="modal-body" style={{display:'flex',flexDirection:'column',gap:14}}>
                      <div className="input-group"><label>Label</label><input required placeholder="Home, Office..." value={addressForm.label} onChange={e => setAddressForm({...addressForm, label: e.target.value})} /></div>
                      <div className="input-group"><label>Full Name</label><input required placeholder="John Doe" value={addressForm.fullName} onChange={e => setAddressForm({...addressForm, fullName: e.target.value})} /></div>
                      <div className="input-group"><label>Phone</label><input required placeholder="+1 555-0123" value={addressForm.phone} onChange={e => setAddressForm({...addressForm, phone: e.target.value})} /></div>
                      <div className="input-group"><label>Street Address</label><input required placeholder="123 Main St, Apt 4" value={addressForm.street} onChange={e => setAddressForm({...addressForm, street: e.target.value})} /></div>
                      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                        <div className="input-group"><label>City</label><input required placeholder="San Francisco" value={addressForm.city} onChange={e => setAddressForm({...addressForm, city: e.target.value})} /></div>
                        <div className="input-group"><label>State</label><input required placeholder="California" value={addressForm.state} onChange={e => setAddressForm({...addressForm, state: e.target.value})} /></div>
                      </div>
                      <div className="input-group"><label>ZIP Code</label><input required placeholder="94102" value={addressForm.zip} onChange={e => setAddressForm({...addressForm, zip: e.target.value})} /></div>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-ghost" onClick={() => setShowAddressForm(false)}>Cancel</button>
                      <button type="submit" className="btn btn-primary">Save Address</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div style={{display:'flex',justifyContent:'flex-end',gap:12,marginTop:24}}>
              <Link to="/cart" className="btn btn-ghost">← Back to Cart</Link>
              <button className="btn btn-primary" disabled={!selectedAddress} onClick={() => setStep(2)}>Continue to Payment →</button>
            </div>
          </div>
        )}

        {/* Step 2: Payment */}
        {step === 2 && (
          <div className="checkout-step animate-slideUp">
            <h2 style={{marginBottom:20}}>Payment Method</h2>
            <div className="payment-options">
              {[
                { id: 'card', icon: '💳', label: 'Credit / Debit Card' },
                { id: 'upi', icon: '📱', label: 'UPI' },
                { id: 'netbanking', icon: '🏦', label: 'Net Banking' }
              ].map(opt => (
                <div key={opt.id}
                  className={`payment-option card card-static ${paymentMethod === opt.id ? 'payment-selected' : ''}`}
                  onClick={() => setPaymentMethod(opt.id)}>
                  <div className="p-md flex items-center gap-md">
                    <span style={{fontSize:28}}>{opt.icon}</span>
                    <div>
                      <strong>{opt.label}</strong>
                      {opt.id === 'card' && <p className="text-sm text-muted">Visa, MasterCard, Amex</p>}
                      {opt.id === 'upi' && <p className="text-sm text-muted">Google Pay, PhonePe, Paytm</p>}
                      {opt.id === 'netbanking' && <p className="text-sm text-muted">All major banks</p>}
                    </div>
                    <div style={{marginLeft:'auto'}}>
                      <div className={`payment-radio ${paymentMethod === opt.id ? 'active' : ''}`} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {paymentMethod === 'card' && (
              <div className="card card-static" style={{marginTop:20}}>
                <div className="p-lg" style={{display:'flex',flexDirection:'column',gap:14}}>
                  <div className="input-group"><label>Card Number</label><input placeholder="4242 4242 4242 4242" maxLength={19} /></div>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                    <div className="input-group"><label>Expiry Date</label><input placeholder="MM/YY" maxLength={5} /></div>
                    <div className="input-group"><label>CVV</label><input placeholder="•••" type="password" maxLength={4} /></div>
                  </div>
                </div>
              </div>
            )}
            {paymentMethod === 'upi' && (
              <div className="card card-static" style={{marginTop:20}}>
                <div className="p-lg">
                  <div className="input-group"><label>UPI ID</label><input placeholder="yourname@upi" /></div>
                </div>
              </div>
            )}
            {paymentMethod === 'netbanking' && (
              <div className="card card-static" style={{marginTop:20}}>
                <div className="p-lg">
                  <div className="input-group"><label>Select Bank</label>
                    <select><option>State Bank of India</option><option>HDFC Bank</option><option>ICICI Bank</option><option>Axis Bank</option><option>Kotak Mahindra Bank</option></select>
                  </div>
                </div>
              </div>
            )}

            <div style={{display:'flex',justifyContent:'space-between',marginTop:24}}>
              <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-primary" onClick={() => setStep(3)}>Review Order →</button>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="checkout-step animate-slideUp">
            <h2 style={{marginBottom:20}}>Review Your Order</h2>

            <div className="review-sections">
              <div className="card card-static" style={{marginBottom:16}}>
                <div className="p-lg">
                  <div className="flex justify-between items-center mb-sm">
                    <h3 style={{fontSize:16}}>Shipping Address</h3>
                    <button className="btn btn-ghost btn-sm" onClick={() => setStep(1)}>Change</button>
                  </div>
                  {selectedAddress && (
                    <div className="text-sm text-secondary">
                      <strong className="text-primary">{selectedAddress.label}</strong> — {selectedAddress.fullName}<br/>
                      {selectedAddress.street}, {selectedAddress.city}, {selectedAddress.state} {selectedAddress.zip}<br/>
                      📞 {selectedAddress.phone}
                    </div>
                  )}
                </div>
              </div>

              <div className="card card-static" style={{marginBottom:16}}>
                <div className="p-lg">
                  <div className="flex justify-between items-center mb-sm">
                    <h3 style={{fontSize:16}}>Payment Method</h3>
                    <button className="btn btn-ghost btn-sm" onClick={() => setStep(2)}>Change</button>
                  </div>
                  <p className="text-sm text-secondary">
                    {paymentMethod === 'card' && '💳 Credit / Debit Card'}
                    {paymentMethod === 'upi' && '📱 UPI'}
                    {paymentMethod === 'netbanking' && '🏦 Net Banking'}
                  </p>
                </div>
              </div>

              <div className="card card-static" style={{marginBottom:16}}>
                <div className="p-lg">
                  <h3 style={{fontSize:16,marginBottom:12}}>Order Items</h3>
                  {cartItems.map(item => (
                    <div key={item.id} className="flex items-center gap-md" style={{padding:'8px 0',borderBottom:'1px solid var(--border-light)'}}>
                      <img src={item.image} alt={item.name} style={{width:48,height:48,borderRadius:8,objectFit:'cover'}} />
                      <div style={{flex:1,minWidth:0}}>
                        <p style={{fontSize:14,fontWeight:600}}>{item.name}</p>
                        <p className="text-sm text-muted">Qty: {item.quantity}</p>
                      </div>
                      <span style={{fontWeight:700}}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                  <div style={{marginTop:16}}>
                    <div className="summary-row"><span>Subtotal</span><span>₹{cartTotal.toLocaleString('en-IN')}</span></div>
                    <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span></div>
                    <div className="summary-row"><span>Tax (18% GST)</span><span>₹{tax.toLocaleString('en-IN')}</span></div>
                    <hr className="divider" style={{margin:'12px 0'}} />
                    <div className="summary-row summary-total"><span>Total</span><span className="text-primary">₹{total.toLocaleString('en-IN')}</span></div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{display:'flex',justifyContent:'space-between',marginTop:24}}>
              <button className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
              <button className="btn btn-primary btn-lg" onClick={handlePlaceOrder} disabled={loading}>
                {loading ? <span className="spinner spinner-sm" style={{borderTopColor:'white'}}/> : '🛒 Place Order'}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .checkout-step { max-width: 680px; margin: 0 auto; }
        .address-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; }
        .address-card { cursor: pointer; border: 2px solid transparent; transition: all var(--transition-fast); }
        .address-card:hover { border-color: var(--primary-light); }
        .address-selected { border-color: var(--primary) !important; background: var(--primary-50); }
        .address-add { border: 2px dashed var(--border); min-height: 160px; }
        .address-add:hover { border-color: var(--primary); }
        .payment-options { display: flex; flex-direction: column; gap: 10px; }
        .payment-option { cursor: pointer; border: 2px solid transparent; transition: all var(--transition-fast); }
        .payment-option:hover { border-color: var(--primary-light); }
        .payment-selected { border-color: var(--primary) !important; background: var(--primary-50); }
        .payment-radio {
          width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--border);
          transition: all var(--transition-fast); position: relative;
        }
        .payment-radio.active {
          border-color: var(--primary); background: var(--primary);
          box-shadow: inset 0 0 0 3px white;
        }
        .summary-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
        .summary-total { font-size: 18px; font-weight: 700; }
      `}</style>
    </div>
  );
}
