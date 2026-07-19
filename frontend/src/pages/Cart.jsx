import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal, cartCount } = useCart();

  const shipping = cartTotal >= 999 ? 0 : 99;
  const tax = cartTotal * 0.18;
  const total = cartTotal + shipping + tax;

  if (cartItems.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added anything to your cart yet.</p>
            <Link to="/" className="btn btn-primary">Start Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-header animate-fadeIn">
          <h1>Shopping Cart</h1>
          <p>{cartCount} item{cartCount !== 1 ? 's' : ''} in your cart</p>
        </div>

        <div className="cart-layout animate-slideUp">
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.id} className="cart-item card card-static">
                <Link to={`/product/${item.id}`} className="cart-item-img">
                  <img src={item.image} alt={item.name} />
                </Link>
                <div className="cart-item-details">
                  <Link to={`/product/${item.id}`}>
                    <h3 className="cart-item-name">{item.name}</h3>
                  </Link>
                  <p className="cart-item-price">₹{item.price.toLocaleString('en-IN')}</p>
                  <div className="cart-item-actions">
                    <div className="qty-selector">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                    <button className="btn btn-ghost btn-sm text-error" onClick={() => removeFromCart(item.id)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      Remove
                    </button>
                  </div>
                </div>
                <div className="cart-item-total">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary card card-static">
            <div className="p-lg">
              <h3 style={{marginBottom:20}}>Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-success">Free</span> : `₹${shipping}`}</span>
              </div>
              <div className="summary-row">
                <span>Tax (18% GST)</span>
                <span>₹{tax.toLocaleString('en-IN')}</span>
              </div>
              {shipping > 0 && (
                <p className="text-sm text-muted" style={{marginTop:8}}>
                  Add ₹{(999 - cartTotal).toLocaleString('en-IN')} more for free shipping!
                </p>
              )}
              <hr className="divider" />
              <div className="summary-row summary-total">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              <Link to="/checkout" className="btn btn-primary btn-block btn-lg" style={{marginTop:20}}>
                Proceed to Checkout
              </Link>
              <Link to="/" className="btn btn-ghost btn-block" style={{marginTop:8}}>
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .cart-layout { display: grid; grid-template-columns: 1fr 380px; gap: 32px; align-items: start; }
        .cart-items { display: flex; flex-direction: column; gap: 12px; }
        .cart-item { display: flex; align-items: center; gap: 16px; padding: 16px; }
        .cart-item-img { width: 100px; height: 100px; border-radius: var(--radius-md); overflow: hidden; flex-shrink: 0; background: var(--bg-alt); }
        .cart-item-img img { width: 100%; height: 100%; object-fit: cover; }
        .cart-item-details { flex: 1; min-width: 0; }
        .cart-item-name { font-size: 15px; font-weight: 600; margin-bottom: 4px; }
        .cart-item-price { color: var(--text-secondary); font-size: 14px; margin-bottom: 10px; }
        .cart-item-actions { display: flex; align-items: center; gap: 12px; }
        .cart-item-total { font-size: 18px; font-weight: 700; color: var(--primary); font-family: var(--font-heading); flex-shrink: 0; }
        .cart-summary { position: sticky; top: calc(var(--nav-height) + 24px); }
        .summary-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
        .summary-total { font-size: 18px; font-weight: 700; color: var(--text); padding: 12px 0; }
        @media (max-width: 768px) {
          .cart-layout { grid-template-columns: 1fr; }
          .cart-item { flex-wrap: wrap; }
          .cart-item-total { width: 100%; text-align: right; }
          .cart-summary { position: static; }
        }
      `}</style>
    </div>
  );
}
