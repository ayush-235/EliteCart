import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Orders() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetch('/api/orders', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setOrders(data.orders || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user, token, navigate]);

  const statusBadge = (status) => {
    const map = { pending: 'badge-warning', shipped: 'badge-info', delivered: 'badge-success' };
    return map[status] || 'badge-primary';
  };

  if (loading) return <div className="page"><div className="loading-page"><div className="spinner" /><p className="text-muted">Loading orders...</p></div></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header animate-fadeIn">
          <h1>My Orders</h1>
          <p>{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <h3>No orders yet</h3>
            <p>When you place an order, it will appear here.</p>
            <Link to="/" className="btn btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-list animate-slideUp">
            {orders.map(order => (
              <div key={order.id} className="order-card card card-static">
                <div className="order-header">
                  <div>
                    <span className="text-sm text-muted">Order #{order.id.slice(0, 8)}</span>
                    <span className="order-date">{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-sm">
                    <span className={`badge ${statusBadge(order.orderStatus)}`}>
                      {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                    </span>
                  </div>
                </div>
                <div className="order-items">
                  {order.items.map((item, i) => (
                    <div key={i} className="order-item">
                      <img src={item.image} alt={item.name} className="order-item-img" />
                      <div className="order-item-info">
                        <Link to={`/product/${item.productId}`} className="order-item-name">{item.name}</Link>
                        <span className="text-sm text-muted">Qty: {item.quantity} × ₹{item.price.toLocaleString('en-IN')}</span>
                      </div>
                      <span className="order-item-total">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <div className="order-footer">
                  <span className="text-sm text-secondary">
                    {order.paymentMethod === 'card' && '💳 Card'}
                    {order.paymentMethod === 'upi' && '📱 UPI'}
                    {order.paymentMethod === 'netbanking' && '🏦 Net Banking'}
                    {' '} • Payment {order.paymentStatus}
                  </span>
                  <span className="order-total">Total: ₹{order.totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .orders-list { display: flex; flex-direction: column; gap: 16px; }
        .order-card { overflow: hidden; }
        .order-header {
          display: flex; justify-content: space-between; align-items: center;
          padding: 16px 20px; background: var(--bg); border-bottom: 1px solid var(--border-light);
        }
        .order-date { display: block; font-size: 13px; font-weight: 600; margin-top: 2px; }
        .order-items { padding: 16px 20px; }
        .order-item {
          display: flex; align-items: center; gap: 14px; padding: 10px 0;
          border-bottom: 1px solid var(--border-light);
        }
        .order-item:last-child { border-bottom: none; }
        .order-item-img { width: 56px; height: 56px; border-radius: var(--radius-md); object-fit: cover; background: var(--bg-alt); flex-shrink: 0; }
        .order-item-info { flex: 1; min-width: 0; }
        .order-item-name { font-size: 14px; font-weight: 600; display: block; margin-bottom: 2px; }
        .order-item-name:hover { color: var(--primary); }
        .order-item-total { font-weight: 700; font-size: 15px; flex-shrink: 0; }
        .order-footer {
          display: flex; justify-content: space-between; align-items: center;
          padding: 14px 20px; background: var(--bg); border-top: 1px solid var(--border-light);
        }
        .order-total { font-size: 17px; font-weight: 800; color: var(--primary); font-family: var(--font-heading); }
        @media (max-width: 480px) {
          .order-header { flex-direction: column; align-items: flex-start; gap: 8px; }
        }
      `}</style>
    </div>
  );
}
