import { Router } from 'express';
import crypto from 'crypto';
import { getProducts, addProduct, updateProduct, deleteProduct, findProductById, findUserById, getReviews, addReview } from '../db.js';
import { auth, sellerAuth } from '../middleware/auth.js';

const router = Router();

const CATEGORIES = ['Electronics', 'Fashion', 'Home & Kitchen', 'Beauty', 'Sports', 'Books', 'Toys', 'Automotive'];

// Get all categories
router.get('/categories', (req, res) => {
  res.json({ categories: CATEGORIES });
});

// Get all products with search, filter, sort, pagination
router.get('/', (req, res) => {
  try {
    let products = [...getProducts()];
    const { search, category, sort, page = 1, limit = 12 } = req.query;

    // Search filter
    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (category) {
      products = products.filter(p => p.category === category);
    }

    // Sorting
    switch (sort) {
      case 'price_asc':
        products.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        products.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        products.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        products.reverse();
        break;
      default:
        break;
    }

    const total = products.length;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const pages = Math.ceil(total / limitNum);
    const start = (pageNum - 1) * limitNum;
    const paginatedProducts = products.slice(start, start + limitNum);

    res.json({
      products: paginatedProducts,
      total,
      page: pageNum,
      pages,
      categories: CATEGORIES
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching products.' });
  }
});

// Get single product
router.get('/:id', (req, res) => {
  try {
    const product = findProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const reviews = getReviews().filter(r => r.productId === product.id);
    res.json({ product, reviews });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Create product (seller only)
router.post('/', sellerAuth, (req, res) => {
  try {
    const { name, description, features, price, category, stock, images } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({ message: 'Name, description, price, and category are required.' });
    }

    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid category.' });
    }

    const product = {
      id: crypto.randomUUID(),
      name,
      description,
      features: features || [],
      price: parseFloat(price),
      category,
      sellerId: req.user.userId,
      stock: parseInt(stock) || 0,
      rating: 0,
      reviewsCount: 0,
      images: images || ['https://picsum.photos/seed/default/600/600']
    };

    addProduct(product);
    res.status(201).json({ product });
  } catch (err) {
    res.status(500).json({ message: 'Server error creating product.' });
  }
});

// Update product (seller only, must own)
router.put('/:id', sellerAuth, (req, res) => {
  try {
    const product = findProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (product.sellerId !== req.user.userId) {
      return res.status(403).json({ message: 'You can only edit your own products.' });
    }

    const allowedUpdates = ['name', 'description', 'features', 'price', 'category', 'stock', 'images'];
    const updates = {};
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        if (key === 'price') updates[key] = parseFloat(req.body[key]);
        else if (key === 'stock') updates[key] = parseInt(req.body[key]);
        else updates[key] = req.body[key];
      }
    }

    const updated = updateProduct(req.params.id, updates);
    res.json({ product: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating product.' });
  }
});

// Delete product (seller only, must own)
router.delete('/:id', sellerAuth, (req, res) => {
  try {
    const product = findProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (product.sellerId !== req.user.userId) {
      return res.status(403).json({ message: 'You can only delete your own products.' });
    }

    deleteProduct(req.params.id);
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting product.' });
  }
});

// Add review (customer only)
router.post('/:id/reviews', auth, async (req, res) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Only customers can write reviews.' });
    }

    const product = findProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const user = findUserById(req.user.userId);

    const review = {
      id: crypto.randomUUID(),
      productId: product.id,
      customerId: req.user.userId,
      customerName: user ? user.name : 'Anonymous',
      rating: parseInt(rating),
      comment: comment || '',
      createdAt: new Date().toISOString()
    };

    addReview(review);

    // Recalculate product rating
    const allReviews = getReviews().filter(r => r.productId === product.id);
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    updateProduct(product.id, {
      rating: Math.round(avgRating * 10) / 10,
      reviewsCount: allReviews.length
    });

    res.status(201).json({ review });
  } catch (err) {
    res.status(500).json({ message: 'Server error adding review.' });
  }
});

export default router;
