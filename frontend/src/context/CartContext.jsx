import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext(null);

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => loadFromStorage('elitecart_cart', []));
  const [wishlistItems, setWishlistItems] = useState(() => loadFromStorage('elitecart_wishlist', []));
  const [toasts, setToasts] = useState([]);

  useEffect(() => { localStorage.setItem('elitecart_cart', JSON.stringify(cartItems)); }, [cartItems]);
  useEffect(() => { localStorage.setItem('elitecart_wishlist', JSON.stringify(wishlistItems)); }, [wishlistItems]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);

  const addToCart = useCallback((product, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { id: product.id, name: product.name, price: product.price, image: product.images?.[0] || '', quantity }];
    });
    showToast(`${product.name} added to cart`);
  }, [showToast]);

  const removeFromCart = useCallback((productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity < 1) return removeFromCart(productId);
    setCartItems(prev => prev.map(item =>
      item.id === productId ? { ...item, quantity } : item
    ));
  }, [removeFromCart]);

  const clearCart = useCallback(() => { setCartItems([]); }, []);

  const addToWishlist = useCallback((product) => {
    setWishlistItems(prev => {
      const exists = prev.find(item => item.id === product.id);
      if (exists) {
        showToast(`${product.name} removed from wishlist`);
        return prev.filter(item => item.id !== product.id);
      }
      showToast(`${product.name} added to wishlist`);
      return [...prev, { id: product.id, name: product.name, price: product.price, image: product.images?.[0] || '', rating: product.rating }];
    });
  }, [showToast]);

  const removeFromWishlist = useCallback((productId) => {
    setWishlistItems(prev => prev.filter(item => item.id !== productId));
  }, []);

  const isInWishlist = useCallback((productId) => wishlistItems.some(item => item.id === productId), [wishlistItems]);
  const isInCart = useCallback((productId) => cartItems.some(item => item.id === productId), [cartItems]);

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems, wishlistItems, toasts,
      addToCart, removeFromCart, updateQuantity, clearCart,
      addToWishlist, removeFromWishlist, isInWishlist, isInCart,
      cartTotal, cartCount, showToast
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
