import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function StarRating({ rating, size = 16, interactive = false, onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="stars" style={{ cursor: interactive ? 'pointer' : 'default' }}>
      {[1,2,3,4,5].map(i => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24"
          fill={i <= (interactive ? (hover || rating) : Math.round(rating)) ? '#f59e0b' : 'none'}
          stroke={i <= (interactive ? (hover || rating) : Math.round(rating)) ? '#f59e0b' : '#cbd5e1'}
          strokeWidth="2" style={{ cursor: interactive ? 'pointer' : 'default' }}
          onMouseEnter={() => interactive && setHover(i)}
          onMouseLeave={() => interactive && setHover(0)}
          onClick={() => interactive && onRate && onRate(i)}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ))}
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const { addToCart, addToWishlist, isInWishlist, showToast } = useCart();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products/${id}`)
      .then(res => res.json())
      .then(data => {
        setProduct(data.product);
        setReviews(data.reviews || []);
        setSelectedImage(0);
        setQuantity(1);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.rating) { showToast('Please select a rating', 'error'); return; }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/products/${id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(reviewForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setReviews(prev => [data.review, ...prev]);
      setReviewForm({ rating: 0, comment: '' });
      showToast('Review submitted!');
      // Refresh product for updated rating
      const pRes = await fetch(`/api/products/${id}`);
      const pData = await pRes.json();
      setProduct(pData.product);
    } catch (err) { showToast(err.message, 'error'); }
    finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="page"><div className="container">
      <div className="pd-layout">
        <div><div className="skeleton" style={{height:450,borderRadius:'var(--radius-lg)'}} /></div>
        <div><div className="skeleton" style={{height:32,width:'70%',marginBottom:16}} /><div className="skeleton" style={{height:20,width:'40%',marginBottom:24}} /><div className="skeleton" style={{height:40,width:'30%',marginBottom:24}} /><div className="skeleton" style={{height:100,marginBottom:16}} /></div>
      </div>
    </div></div>
  );

  if (!product) return (
    <div className="page"><div className="container"><div className="empty-state">
      <h3>Product not found</h3><p>This product may have been removed.</p>
      <Link to="/" className="btn btn-primary">Browse Products</Link>
    </div></div></div>
  );

  const stockStatus = product.stock > 10 ? 'in-stock' : product.stock > 0 ? 'low-stock' : 'out-of-stock';

  return (
    <div className="page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb animate-fadeIn">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to={`/?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
          <span>/</span>
          <span className="text-muted">{product.name}</span>
        </nav>

        <div className="pd-layout animate-slideUp">
          {/* Images */}
          <div className="pd-images">
            <div className="pd-main-image">
              <img src={product.images[selectedImage]} alt={product.name} />
            </div>
            {product.images.length > 1 && (
              <div className="pd-thumbnails">
                {product.images.map((img, i) => (
                  <button key={i} className={`pd-thumb ${i === selectedImage ? 'active' : ''}`}
                    onClick={() => setSelectedImage(i)}>
                    <img src={img} alt={`${product.name} view ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="pd-details">
            <span className="badge badge-primary" style={{marginBottom:12}}>{product.category}</span>
            <h1 className="pd-title">{product.name}</h1>

            <div className="pd-rating">
              <StarRating rating={product.rating} size={18} />
              <span className="pd-rating-text">{product.rating.toFixed(1)}</span>
              <span className="text-muted">({product.reviewsCount} reviews)</span>
            </div>

            <div className="pd-price">₹{product.price.toLocaleString('en-IN')}</div>

            <p className="pd-description">{product.description}</p>

            {/* Features */}
            {product.features?.length > 0 && (
              <div className="pd-features">
                <h3>Key Features</h3>
                <ul>
                  {product.features.map((f, i) => (
                    <li key={i}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Stock */}
            <div className={`pd-stock pd-stock-${stockStatus}`}>
              {stockStatus === 'in-stock' && '✓ In Stock'}
              {stockStatus === 'low-stock' && `⚠ Only ${product.stock} left`}
              {stockStatus === 'out-of-stock' && '✕ Out of Stock'}
            </div>

            {/* Actions */}
            <div className="pd-actions">
              <div className="qty-selector">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
              <button className="btn btn-primary btn-lg" style={{flex:1}}
                disabled={product.stock === 0}
                onClick={() => addToCart(product, quantity)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                Add to Cart
              </button>
              <button className={`btn ${isInWishlist(product.id) ? 'btn-danger' : 'btn-outline'}`}
                onClick={() => addToWishlist(product)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill={isInWishlist(product.id) ? 'white' : 'none'}
                  stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="pd-reviews animate-fadeIn">
          <h2 className="section-title">Customer Reviews ({reviews.length})</h2>

          {/* Write Review */}
          {user?.role === 'customer' ? (
            <form className="review-form card card-static" onSubmit={handleReviewSubmit}>
              <div className="p-lg">
                <h3 style={{marginBottom:12}}>Write a Review</h3>
                <div style={{marginBottom:12}}>
                  <label className="text-sm text-secondary" style={{display:'block',marginBottom:6}}>Your Rating</label>
                  <StarRating rating={reviewForm.rating} size={28} interactive onRate={r => setReviewForm(f => ({...f, rating: r}))} />
                </div>
                <div className="input-group" style={{marginBottom:16}}>
                  <label>Your Review</label>
                  <textarea placeholder="Share your experience with this product..." value={reviewForm.comment}
                    onChange={e => setReviewForm(f => ({...f, comment: e.target.value}))} rows={3} />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <span className="spinner spinner-sm" style={{borderTopColor:'white'}}/> : 'Submit Review'}
                </button>
              </div>
            </form>
          ) : !user ? (
            <div className="card card-static p-lg" style={{textAlign:'center',marginBottom:24}}>
              <p className="text-secondary">Please <Link to="/login" style={{color:'var(--primary)',fontWeight:600}}>sign in</Link> to write a review.</p>
            </div>
          ) : null}

          {/* Review List */}
          <div className="review-list">
            {reviews.length === 0 ? (
              <p className="text-muted" style={{textAlign:'center',padding:32}}>No reviews yet. Be the first to review!</p>
            ) : reviews.map(review => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <div className="review-avatar">{review.customerName.charAt(0).toUpperCase()}</div>
                  <div>
                    <strong>{review.customerName}</strong>
                    <div className="flex items-center gap-sm">
                      <StarRating rating={review.rating} size={13} />
                      <span className="text-muted text-sm">{new Date(review.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                {review.comment && <p className="review-comment">{review.comment}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>

      <style>{`
        .breadcrumb { display: flex; align-items: center; gap: 8px; font-size: 13px; margin-bottom: 24px; flex-wrap: wrap; }
        .breadcrumb a { color: var(--text-secondary); }
        .breadcrumb a:hover { color: var(--primary); }
        .pd-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; margin-bottom: 60px; }
        .pd-main-image { border-radius: var(--radius-lg); overflow: hidden; background: var(--bg-alt); aspect-ratio: 1; }
        .pd-main-image img { width: 100%; height: 100%; object-fit: cover; }
        .pd-thumbnails { display: flex; gap: 10px; margin-top: 12px; }
        .pd-thumb {
          width: 72px; height: 72px; border-radius: var(--radius-md); overflow: hidden;
          border: 2px solid var(--border); cursor: pointer; transition: all var(--transition-fast);
        }
        .pd-thumb.active { border-color: var(--primary); box-shadow: 0 0 0 2px var(--primary-100); }
        .pd-thumb:hover { border-color: var(--primary-light); }
        .pd-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .pd-title { font-size: 28px; margin-bottom: 12px; line-height: 1.3; }
        .pd-rating { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
        .pd-rating-text { font-weight: 700; font-size: 16px; }
        .pd-price { font-size: 32px; font-weight: 800; color: var(--primary); font-family: var(--font-heading); margin-bottom: 16px; }
        .pd-description { color: var(--text-secondary); line-height: 1.8; margin-bottom: 24px; }
        .pd-features h3 { font-size: 16px; margin-bottom: 12px; }
        .pd-features ul { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
        .pd-features li { display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--text-secondary); }
        .pd-stock { font-size: 14px; font-weight: 600; margin-bottom: 24px; }
        .pd-stock-in-stock { color: var(--success); }
        .pd-stock-low-stock { color: var(--warning); }
        .pd-stock-out-of-stock { color: var(--error); }
        .pd-actions { display: flex; gap: 12px; align-items: center; }
        .pd-reviews { margin-top: 20px; }
        .review-form { margin-bottom: 24px; }
        .review-list { display: flex; flex-direction: column; gap: 16px; }
        .review-card { background: var(--surface); border-radius: var(--radius-lg); padding: 20px; border: 1px solid var(--border-light); }
        .review-header { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
        .review-avatar {
          width: 40px; height: 40px; border-radius: 50%;
          background: linear-gradient(135deg, var(--primary-light), var(--primary));
          color: white; display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 16px; flex-shrink: 0;
        }
        .review-comment { color: var(--text-secondary); line-height: 1.7; font-size: 14px; }
        .section-title { font-size: 22px; margin-bottom: 20px; }
        @media (max-width: 768px) {
          .pd-layout { grid-template-columns: 1fr; gap: 24px; }
          .pd-title { font-size: 22px; }
          .pd-price { font-size: 26px; }
          .pd-actions { flex-wrap: wrap; }
        }
      `}</style>
    </div>
  );
}
