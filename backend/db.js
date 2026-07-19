import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'data', 'db.json');

let data = null;

function loadData() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      data = JSON.parse(raw);
    } else {
      data = { users: [], products: [], orders: [], reviews: [] };
      saveData();
    }
  } catch (err) {
    console.error('Error loading database:', err);
    data = { users: [], products: [], orders: [], reviews: [] };
  }
}

function saveData() {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving database:', err);
  }
}

function getData() {
  loadData();
  return data;
}

export function getUsers() { return getData().users; }
export function getProducts() { return getData().products; }
export function getOrders() { return getData().orders; }
export function getReviews() { return getData().reviews; }

export function saveUsers(users) { getData().users = users; saveData(); }
export function saveProducts(products) { getData().products = products; saveData(); }
export function saveOrders(orders) { getData().orders = orders; saveData(); }
export function saveReviews(reviews) { getData().reviews = reviews; saveData(); }

export function addUser(user) { getData().users.push(user); saveData(); return user; }
export function addProduct(product) { getData().products.push(product); saveData(); return product; }
export function addOrder(order) { getData().orders.push(order); saveData(); return order; }
export function addReview(review) { getData().reviews.push(review); saveData(); return review; }

export function findUserByEmail(email) {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
}
export function findUserById(id) {
  return getUsers().find(u => u.id === id);
}
export function findProductById(id) {
  return getProducts().find(p => p.id === id);
}
export function findOrderById(id) {
  return getOrders().find(o => o.id === id);
}

export function updateUser(id, updates) {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...updates };
  saveData();
  return users[idx];
}

export function updateProduct(id, updates) {
  const products = getProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return null;
  products[idx] = { ...products[idx], ...updates };
  saveData();
  return products[idx];
}

export function updateOrder(id, updates) {
  const orders = getOrders();
  const idx = orders.findIndex(o => o.id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], ...updates };
  saveData();
  return orders[idx];
}

export function deleteProduct(id) {
  const products = getProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return false;
  products.splice(idx, 1);
  saveData();
  return true;
}

// Initialize on import
loadData();
