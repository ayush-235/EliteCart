import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const CATEGORIES = ['Electronics', 'Fashion', 'Home & Kitchen', 'Beauty', 'Sports', 'Books', 'Toys', 'Automotive'];

export default function SellerDashboard() {
  const { user, token } = useAuth();
  const { showToast } = useCart();
  const navigate = useNavigate();
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({ name: '', description: '', features: '', price: '', category: 'Electronics', stock: '', images: '' });

  useEffect(() => {
    if (!user || user.role !== 'seller') { navigate('/'); return; }
    fetchData();
  }, [user, token]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes] = await Promise.all([
        fetch('/api/products', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/orders/seller', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      const pData = await pRes.json();
      const oData = await oRes.json();
      setProducts((pData.products || []).filter(p => p.sellerId === user.id));
      setOrders(oData.orders || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setProductForm({ name: '', description: '', features: '', price: '', category: 'Electronics', stock: '', images: '' });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      features: (product.features || []).join('\n'),
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
      images: (product.images || []).join('\n')
    });
    setShowModal(true);
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    const body = {
      name: productForm.name,
      description: productForm.description,
      features: productForm.features.split('\n').map(f => f.trim()).filter(Boolean),
      price: parseFloat(productForm.price),
      category: productForm.category,
      stock: parseInt(productForm.stock),
      images: productForm.images.split('\n').map(u => u.trim()).filter(Boolean)
    };
    if (body.images.length === 0) body.images = [`https://picsum.photos/seed/${Date.now()}/600/600`];

    try {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      showToast(editingProduct ? 'Product updated!' : 'Product created!');
      setShowModal(false);
      fetchData();
    } catch (err) { showToast(err.message, 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.message); }
      showToast('Product deleted');
      fetchData();
    } catch (err) { showToast(err.message, 'error'); }
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.message); }
      showToast('Order status updated!');
      fetchData();
    } catch (err) { showToast(err.message, 'error'); }
  };

  // Analytics
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const avgRating = products.length ? (products.reduce((s, p) => s + p.rating, 0) / products.length).toFixed(1) : '0.0';

  if (!user || user.role !== 'seller') return null;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header animate-fadeIn">
          <h1>Seller Dashboard</h1>
          <p>Manage your store, products, and orders</p>
        </div>

        {/* Tabs */}
        <div className="tabs animate-fadeIn">
          <button className={`tab ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>📦 Products</button>
          <button className={`tab ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>🧾 Orders</button>
          <button className={`tab ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>📊 Analytics</button>
        </div>

        {loading ? <div className="loading-page"><div className="spinner"/></div> : (
          <>
            {/* Products Tab */}
            {tab === 'products' && (
              <div className="animate-fadeIn">
                <div className="flex justify-between items-center" style={{marginBottom:20}}>
                  <p className="text-secondary">{products.length} product{products.length !== 1 ? 's' : ''}</p>
                  <button className="btn btn-primary" onClick={openAddModal}>+ Add Product</button>
                </div>
                {products.length === 0 ? (
                  <div className="empty-state">
                    <h3>No products yet</h3>
                    <p>Add your first product to start selling!</p>
                    <button className="btn btn-primary" onClick={openAddModal}>Add Product</button>
                  </div>
                ) : (
                  <div className="seller-products-grid">
                    {products.map(p => (
                      <div key={p.id} className="card card-static seller-product-card">
                        <div className="sp-img"><img src={p.images[0]} alt={p.name} /></div>
                        <div className="sp-body">
                          <span className="badge badge-primary" style={{marginBottom:6,fontSize:11}}>{p.category}</span>
                          <h3 className="sp-name">{p.name}</h3>
                          <div className="sp-meta">
                            <span className="sp-price">₹{p.price.toLocaleString('en-IN')}</span>
                            <span className="text-sm text-muted">Stock: {p.stock}</span>
                          </div>
                          <div className="sp-meta" style={{marginTop:4}}>
                            <span className="text-sm">⭐ {p.rating.toFixed(1)} ({p.reviewsCount})</span>
                          </div>
                          <div className="sp-actions">
                            <button className="btn btn-outline btn-sm" onClick={() => openEditModal(p)}>Edit</button>
                            <button className="btn btn-ghost btn-sm text-error" onClick={() => handleDelete(p.id)}>Delete</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Orders Tab */}
            {tab === 'orders' && (
              <div className="animate-fadeIn">
                {orders.length === 0 ? (
                  <div className="empty-state">
                    <h3>No orders yet</h3>
                    <p>Orders containing your products will appear here.</p>
                  </div>
                ) : (
                  <div className="seller-orders">
                    {orders.map(order => (
                      <div key={order.id} className="card card-static" style={{marginBottom:12}}>
                        <div className="so-header">
                          <div>
                            <span className="text-sm text-muted">Order #{order.id.slice(0, 8)}</span>
                            <span className="so-date">{new Date(order.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-sm">
                            <select value={order.orderStatus}
                              onChange={e => handleStatusUpdate(order.id, e.target.value)}
                              style={{padding:'6px 32px 6px 12px',borderRadius:'var(--radius-md)',fontSize:13,fontWeight:600}}>
                              <option value="pending">Pending</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                            </select>
                          </div>
                        </div>
                        <div style={{padding:'12px 20px'}}>
                          {order.items.filter(i => i.sellerId === user.id).map((item, idx) => (
                            <div key={idx} className="flex items-center gap-md" style={{padding:'6px 0'}}>
                              <img src={item.image} alt={item.name} style={{width:40,height:40,borderRadius:6,objectFit:'cover'}} />
                              <div style={{flex:1}}>
                                <p style={{fontSize:13,fontWeight:600}}>{item.name}</p>
                                <p className="text-sm text-muted">Qty: {item.quantity}</p>
                              </div>
                              <span style={{fontWeight:600,fontSize:14}}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                            </div>
                          ))}
                        </div>
                        <div className="so-footer">
                          <span className="text-sm text-muted">
                            📍 {order.shippingAddress?.city}, {order.shippingAddress?.state}
                          </span>
                          <span style={{fontWeight:700,color:'var(--primary)'}}>₹{order.totalAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Analytics Tab */}
            {tab === 'analytics' && (
              <div className="animate-fadeIn">
                <div className="analytics-grid">
                  <div className="analytics-card card card-static">
                    <div className="p-lg text-center">
                      <span style={{fontSize:36,display:'block',marginBottom:8}}>📦</span>
                      <p className="analytics-value">{products.length}</p>
                      <p className="text-sm text-muted">Total Products</p>
                    </div>
                  </div>
                  <div className="analytics-card card card-static">
                    <div className="p-lg text-center">
                      <span style={{fontSize:36,display:'block',marginBottom:8}}>🧾</span>
                      <p className="analytics-value">{orders.length}</p>
                      <p className="text-sm text-muted">Total Orders</p>
                    </div>
                  </div>
                  <div className="analytics-card card card-static">
                    <div className="p-lg text-center">
                      <span style={{fontSize:36,display:'block',marginBottom:8}}>💰</span>
                      <p className="analytics-value">₹{totalRevenue.toLocaleString('en-IN')}</p>
                      <p className="text-sm text-muted">Total Revenue</p>
                    </div>
                  </div>
                  <div className="analytics-card card card-static">
                    <div className="p-lg text-center">
                      <span style={{fontSize:36,display:'block',marginBottom:8}}>⭐</span>
                      <p className="analytics-value">{avgRating}</p>
                      <p className="text-sm text-muted">Avg Rating</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Product Modal */}
        {showModal && (
          <div className="overlay" onClick={() => setShowModal(false)}>
            <div className="modal" style={{maxWidth:580}} onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                <button onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSubmitProduct}>
                <div className="modal-body" style={{display:'flex',flexDirection:'column',gap:14,maxHeight:'65vh',overflowY:'auto'}}>
                  <div className="input-group"><label>Product Name</label><input required value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} placeholder="Premium Wireless Headphones" /></div>
                  <div className="input-group"><label>Description</label><textarea required value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} placeholder="Describe your product..." rows={3} /></div>
                  <div className="input-group"><label>Features (one per line)</label><textarea value={productForm.features} onChange={e => setProductForm({...productForm, features: e.target.value})} placeholder="Feature 1&#10;Feature 2&#10;Feature 3" rows={3} /></div>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                    <div className="input-group"><label>Price (₹)</label><input required type="number" step="0.01" min="0" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} /></div>
                    <div className="input-group"><label>Stock</label><input required type="number" min="0" value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} /></div>
                  </div>
                  <div className="input-group"><label>Category</label>
                    <select value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="input-group"><label>Image URLs (one per line)</label><textarea value={productForm.images} onChange={e => setProductForm({...productForm, images: e.target.value})} placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg" rows={2} /></div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">{editingProduct ? 'Update Product' : 'Add Product'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .seller-products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
        .seller-product-card { display: flex; flex-direction: column; }
        .sp-img { height: 180px; overflow: hidden; background: var(--bg-alt); }
        .sp-img img { width: 100%; height: 100%; object-fit: cover; }
        .sp-body { padding: 14px; display: flex; flex-direction: column; flex: 1; }
        .sp-name { font-size: 15px; font-weight: 600; margin-bottom: 8px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .sp-meta { display: flex; justify-content: space-between; align-items: center; }
        .sp-price { font-size: 18px; font-weight: 800; color: var(--primary); font-family: var(--font-heading); }
        .sp-actions { display: flex; gap: 8px; margin-top: 12px; }
        .so-header {
          display: flex; justify-content: space-between; align-items: center;
          padding: 14px 20px; background: var(--bg); border-bottom: 1px solid var(--border-light);
        }
        .so-date { display: block; font-size: 13px; font-weight: 600; margin-top: 2px; }
        .so-footer {
          display: flex; justify-content: space-between; align-items: center;
          padding: 12px 20px; border-top: 1px solid var(--border-light); background: var(--bg);
        }
        .analytics-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .analytics-value { font-size: 28px; font-weight: 800; color: var(--primary); font-family: var(--font-heading); margin-bottom: 4px; }
        @media (max-width: 768px) {
          .analytics-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .analytics-grid { grid-template-columns: 1fr; }
          .seller-products-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
