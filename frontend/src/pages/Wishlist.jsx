import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Wishlist() {
  const { wishlistItems, removeFromWishlist, addToCart } = useCart();

  if (wishlistItems.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            <h3>Your wishlist is empty</h3>
            <p>Save items you love to your wishlist and come back to them later.</p>
            <Link to="/" className="btn btn-primary">Discover Products</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-header animate-fadeIn">
          <h1>My Wishlist</h1>
          <p>{wishlistItems.length} item{wishlistItems.length !== 1 ? 's' : ''} saved</p>
        </div>

        <div className="grid grid-auto animate-slideUp">
          {wishlistItems.map(item => (
            <div key={item.id} className="card wish-card">
              <Link to={`/product/${item.id}`} className="wish-card-img">
                <img src={item.image} alt={item.name} />
              </Link>
              <div className="wish-card-body">
                <Link to={`/product/${item.id}`}>
                  <h3 className="wish-card-name">{item.name}</h3>
                </Link>
                <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
                  <div className="stars">
                    {[1,2,3,4,5].map(i => (
                      <svg key={i} width={14} height={14} viewBox="0 0 24 24"
                        fill={i <= Math.round(item.rating || 0) ? '#f59e0b' : 'none'}
                        stroke={i <= Math.round(item.rating || 0) ? '#f59e0b' : '#cbd5e1'} strokeWidth="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="wish-card-price">₹{item.price.toLocaleString('en-IN')}</p>
                <div className="wish-card-actions">
                  <button className="btn btn-primary btn-sm" style={{flex:1}}
                    onClick={() => addToCart({ id: item.id, name: item.name, price: item.price, images: [item.image] })}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                    Add to Cart
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => removeFromWishlist(item.id)}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .wish-card { display: flex; flex-direction: column; }
        .wish-card-img { aspect-ratio: 1; overflow: hidden; background: var(--bg-alt); }
        .wish-card-img img { width: 100%; height: 100%; object-fit: cover; transition: transform var(--transition-slow); }
        .wish-card:hover .wish-card-img img { transform: scale(1.05); }
        .wish-card-body { padding: 16px; display: flex; flex-direction: column; flex: 1; }
        .wish-card-name { font-size: 15px; font-weight: 600; margin-bottom: 6px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .wish-card-price { font-size: 20px; font-weight: 800; color: var(--primary); font-family: var(--font-heading); margin-bottom: 12px; margin-top: auto; }
        .wish-card-actions { display: flex; gap: 8px; }
      `}</style>
    </div>
  );
}
