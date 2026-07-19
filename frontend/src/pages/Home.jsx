import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CATEGORY_ICONS = {
  'Electronics': '💻', 'Fashion': '👗', 'Home & Kitchen': '🏠',
  'Beauty': '✨', 'Sports': '⚽', 'Books': '📚', 'Toys': '🧸', 'Automotive': '🚗'
};

function StarRating({ rating, size = 14 }) {
  return (
    <div className="stars">
      {[1,2,3,4,5].map(i => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24"
          fill={i <= Math.round(rating) ? '#f59e0b' : 'none'}
          stroke={i <= Math.round(rating) ? '#f59e0b' : '#cbd5e1'} strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ))}
    </div>
  );
}

export default function Home() {
  const [searchParams] = useSearchParams();
  const { user, token } = useAuth();
  const { addToCart, addToWishlist, isInWishlist, showToast } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [sort, setSort] = useState('');

  // Seller Quick Actions
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({ name: '', description: '', features: '', price: '', category: 'Electronics', stock: '', images: '' });

  const searchQuery = searchParams.get('search') || '';
  const categoryFilter = searchParams.get('category') || '';

  const fetchProducts = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (categoryFilter) params.set('category', categoryFilter);
    if (sort) params.set('sort', sort);
    params.set('page', page);
    params.set('limit', 12);

    fetch(`/api/products?${params}`)
      .then(res => res.json())
      .then(data => {
        setProducts(data.products || []);
        setTotal(data.total || 0);
        setPages(data.pages || 1);
        setCategories(data.categories || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, [searchQuery, categoryFilter, sort, page]);

  useEffect(() => { setPage(1); }, [searchQuery, categoryFilter, sort]);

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
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      showToast(editingProduct ? 'Product updated!' : 'Product created!');
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      showToast('Product deleted!');
      fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="page">
      {/* Hero Section */}
      {!searchQuery && !categoryFilter && (
        <section className="hero">
          <div className="container">
            <div className="hero-content animate-slideUp">
              <span className="hero-badge">✨ Premium Shopping Experience</span>
              <h1>Discover Products<br />You'll <span className="hero-accent">Love</span></h1>
              <p>Curated collections of the finest products from trusted sellers. Quality guaranteed, delivered to your doorstep.</p>
              <div className="hero-actions">
                <Link to="/?category=Electronics" className="btn btn-primary btn-lg">Shop Electronics</Link>
                <Link to="/?category=Fashion" className="btn btn-outline btn-lg">Explore Fashion</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="container">
        {/* Category Row */}
        {!searchQuery && !categoryFilter && (
          <section className="categories-section animate-fadeIn">
            <h2 className="section-title">Shop by Category</h2>
            <div className="categories-scroll">
              {Object.entries(CATEGORY_ICONS).map(([cat, icon]) => (
                <Link key={cat} to={`/?category=${encodeURIComponent(cat)}`} className="category-card">
                  <span className="category-icon">{icon}</span>
                  <span className="category-name">{cat}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Product List Header */}
        <section className="products-section">
          <div className="products-header">
            <div>
              <h2 className="section-title" style={{marginBottom:4}}>
                {searchQuery ? `Results for "${searchQuery}"` :
                 categoryFilter ? categoryFilter : 'All Products'}
              </h2>
              <p className="text-muted text-sm">{total} product{total !== 1 ? 's' : ''} found</p>
            </div>
            <div className="products-controls">
              {categoryFilter && (
                <Link to="/" className="btn btn-ghost btn-sm">
                  ✕ Clear Filter
                </Link>
              )}
              {user && user.role === 'seller' && (
                <button className="btn btn-primary btn-sm" onClick={openAddModal} style={{marginRight: 8}}>
                  + Add Product
                </button>
              )}
              <select value={sort} onChange={e => setSort(e.target.value)} style={{minWidth:160}}>
                <option value="">Sort: Default</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-auto">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="card" style={{overflow:'hidden'}}>
                  <div className="skeleton" style={{height:220,borderRadius:0}} />
                  <div style={{padding:16}}>
                    <div className="skeleton" style={{height:18,width:'80%',marginBottom:8}} />
                    <div className="skeleton" style={{height:14,width:'50%',marginBottom:12}} />
                    <div className="skeleton" style={{height:24,width:'40%'}} />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <h3>No products found</h3>
              <p>Try adjusting your search or browse our categories.</p>
              <Link to="/" className="btn btn-primary">Browse All Products</Link>
            </div>
          ) : (
            <div className="grid grid-auto">
              {products.map((product, idx) => (
                <div key={product.id} className="product-card card animate-slideUp" style={{animationDelay: `${idx * 50}ms`}}>
                  <Link to={`/product/${product.id}`} className="product-card-img">
                    <img src={product.images[0]} alt={product.name} loading="lazy" />
                    <span className="product-card-category">{product.category}</span>
                  </Link>
                  <div className="product-card-body">
                    <Link to={`/product/${product.id}`}>
                      <h3 className="product-card-name">{product.name}</h3>
                    </Link>
                    <div className="product-card-rating">
                      <StarRating rating={product.rating} />
                      <span className="text-muted text-sm">({product.reviewsCount})</span>
                    </div>
                    <div className="product-card-footer">
                      <span className="product-card-price">₹{product.price.toLocaleString('en-IN')}</span>
                       <div className="product-card-actions">
                        {user && user.role === 'seller' && product.sellerId === user.id ? (
                          <>
                            <button className="btn btn-outline btn-xs" onClick={() => openEditModal(product)} title="Edit Product" style={{padding: '4px 8px', fontSize: '12px', height: '32px'}}>
                              Edit
                            </button>
                            <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDeleteProduct(product.id)} title="Delete Product" style={{padding: '4px 8px', fontSize: '12px', height: '32px'}}>
                              Delete
                            </button>
                          </>
                        ) : (
                          <>
                            <button className={`product-card-wish ${isInWishlist(product.id) ? 'active' : ''}`}
                              onClick={() => addToWishlist(product)} title="Wishlist">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill={isInWishlist(product.id) ? '#ef4444' : 'none'}
                                stroke={isInWishlist(product.id) ? '#ef4444' : 'currentColor'} strokeWidth="2">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                              </svg>
                            </button>
                            <button className="btn btn-primary btn-sm" onClick={() => addToCart(product)}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>
                              Add
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="pagination">
              <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              {[...Array(pages)].map((_, i) => (
                <button key={i} className={`btn btn-sm ${page === i + 1 ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setPage(i + 1)}>{i + 1}</button>
              ))}
              <button className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </section>
      </div>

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
                    {['Electronics', 'Fashion', 'Home & Kitchen', 'Beauty', 'Sports', 'Books', 'Toys', 'Automotive'].map(c => <option key={c} value={c}>{c}</option>)}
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

      <style>{`
        .hero {
          padding: 80px 0 60px;
          background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 50%, #f5f3ff 100%);
          margin-top: calc(-1 * var(--nav-height) - 24px);
          padding-top: calc(var(--nav-height) + 60px);
          margin-bottom: 40px;
        }
        .hero-content { max-width: 620px; }
        .hero-badge {
          display: inline-block; padding: 6px 16px;
          background: var(--surface); border-radius: var(--radius-full);
          font-size: 13px; font-weight: 600; color: var(--primary);
          box-shadow: var(--shadow-sm); margin-bottom: 20px;
        }
        .hero h1 { font-size: 48px; line-height: 1.15; margin-bottom: 16px; letter-spacing: -.02em; }
        .hero-accent {
          background: linear-gradient(135deg, var(--primary), var(--accent));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .hero p { font-size: 17px; color: var(--text-secondary); line-height: 1.7; margin-bottom: 28px; max-width: 500px; }
        .hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }
        .categories-section { margin-bottom: 48px; }
        .section-title { font-size: 22px; margin-bottom: 20px; }
        .categories-scroll {
          display: flex; gap: 16px; overflow-x: auto; padding-bottom: 8px;
          scrollbar-width: thin;
        }
        .category-card {
          display: flex; flex-direction: column; align-items: center; gap: 10px;
          padding: 20px 28px; background: var(--surface); border-radius: var(--radius-lg);
          border: 1.5px solid var(--border-light); min-width: 120px;
          transition: all var(--transition-normal); cursor: pointer;
        }
        .category-card:hover {
          border-color: var(--primary); box-shadow: var(--shadow-md);
          transform: translateY(-3px);
        }
        .category-icon { font-size: 28px; }
        .category-name { font-size: 13px; font-weight: 600; color: var(--text-secondary); white-space: nowrap; }
        .products-header {
          display: flex; justify-content: space-between; align-items: flex-end;
          margin-bottom: 24px; flex-wrap: wrap; gap: 12px;
        }
        .products-controls { display: flex; align-items: center; gap: 8px; }
        .product-card { display: flex; flex-direction: column; }
        .product-card-img {
          position: relative; overflow: hidden; aspect-ratio: 1;
          background: var(--bg-alt);
        }
        .product-card-img img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform var(--transition-slow);
        }
        .product-card:hover .product-card-img img { transform: scale(1.05); }
        .product-card-category {
          position: absolute; top: 12px; left: 12px;
          padding: 4px 10px; background: rgba(255,255,255,.9);
          backdrop-filter: blur(8px); border-radius: var(--radius-full);
          font-size: 11px; font-weight: 600; color: var(--text-secondary);
        }
        .product-card-body { padding: 16px; display: flex; flex-direction: column; flex: 1; }
        .product-card-name {
          font-size: 15px; font-weight: 600; line-height: 1.4;
          margin-bottom: 6px; color: var(--text);
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
        }
        .product-card-rating { display: flex; align-items: center; gap: 6px; margin-bottom: 12px; }
        .product-card-footer {
          display: flex; justify-content: space-between; align-items: center;
          margin-top: auto;
        }
        .product-card-price {
          font-size: 20px; font-weight: 800; color: var(--primary);
          font-family: var(--font-heading);
        }
        .product-card-actions { display: flex; align-items: center; gap: 6px; }
        .product-card-wish {
          width: 36px; height: 36px; border-radius: var(--radius-md);
          display: flex; align-items: center; justify-content: center;
          color: var(--text-muted); transition: all var(--transition-fast);
          border: 1.5px solid var(--border);
        }
        .product-card-wish:hover, .product-card-wish.active { color: #ef4444; border-color: #fecaca; background: #fef2f2; }
        .pagination {
          display: flex; align-items: center; justify-content: center;
          gap: 6px; margin-top: 40px;
        }
        @media (max-width: 768px) {
          .hero h1 { font-size: 32px; }
          .hero { padding-bottom: 40px; }
          .products-header { flex-direction: column; align-items: flex-start; }
        }
        @media (max-width: 480px) {
          .hero h1 { font-size: 26px; }
          .hero-actions { flex-direction: column; }
          .hero-actions .btn { width: 100%; }
        }
      `}</style>
    </div>
  );
}
