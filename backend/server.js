import express from "express";
import Database from "better-sqlite3";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Setup paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Setup app
const app = express();
app.use(express.json());
app.use(cors());

// JWT Secret
const JWT_SECRET = "abcde_ventures_secret_key_2024";

// Setup database
const dbPath = join(__dirname, "database.db");
const db = new Database(dbPath);

// Create tables
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    token TEXT DEFAULT NULL,
    cart_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL DEFAULT 0,
    status TEXT DEFAULT 'available',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS carts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cart_id INTEGER NOT NULL,
    item_id INTEGER NOT NULL,
    FOREIGN KEY (cart_id) REFERENCES carts(id),
    FOREIGN KEY (item_id) REFERENCES items(id)
  );
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cart_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cart_id) REFERENCES carts(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`).run();

// Seed sample items if none exist
const itemCount = db.prepare("SELECT COUNT(*) as count FROM items").get();
if (itemCount.count === 0) {
  const insertItem = db.prepare("INSERT INTO items (name, price, status) VALUES (?, ?, ?)");
  const sampleItems = [
    ["Wireless Headphones", 79.99, "available"],
    ["Smart Watch", 199.99, "available"],
    ["Laptop Stand", 49.99, "available"],
    ["Mechanical Keyboard", 129.99, "available"],
    ["USB-C Hub", 39.99, "available"],
    ["Webcam HD", 89.99, "available"],
    ["Monitor Light Bar", 59.99, "available"],
    ["Ergonomic Mouse", 69.99, "available"],
    ["Desk Mat", 29.99, "available"],
    ["Phone Stand", 19.99, "available"],
  ];
  for (const item of sampleItems) {
    insertItem.run(...item);
  }
}

// Auth Middleware - validates token against DB stored token
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.startsWith("Bearer ") 
    ? authHeader.slice(7) 
    : authHeader;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(decoded.id);
    
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }
    
    // Check if token matches the one stored in DB
    if (user.token !== token) {
      return res.status(401).json({ error: "Invalid session" });
    }
    
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

// Health check
app.get("/", (req, res) => res.send("API is Working"));

// ============ USER ENDPOINTS ============

// POST /users - Create a new user
app.post("/users", async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = db.prepare(
      "INSERT INTO users (username, password) VALUES (?, ?)"
    ).run(username, hashedPassword);

    res.status(201).json({ 
      id: result.lastInsertRowid, 
      username,
      message: "User created successfully" 
    });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(400).json({ error: "Username already exists" });
    }
    res.status(500).json({ error: err.message });
  }
});

// GET /users - List all users
app.get("/users", (req, res) => {
  try {
    const users = db.prepare("SELECT id, username, created_at FROM users").all();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /users/login - Login with single-device session management
app.post("/users/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
    
    if (!user) {
      return res.status(400).json({ error: "Invalid username/password" });
    }

    // Check if user is already logged in on another device
    if (user.token) {
      return res.status(403).json({ 
        error: "You cannot login on another device.",
        code: "ALREADY_LOGGED_IN"
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: "Invalid username/password" });
    }

    // Generate token
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "24h" });

    // Store token in DB
    db.prepare("UPDATE users SET token = ? WHERE id = ?").run(token, user.id);

    res.json({ 
      token, 
      user: { id: user.id, username: user.username } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /users/logout - Clear token from DB
app.post("/users/logout", authMiddleware, (req, res) => {
  try {
    db.prepare("UPDATE users SET token = NULL WHERE id = ?").run(req.user.id);
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ ITEM ENDPOINTS ============

// POST /items - Create an item
app.post("/items", (req, res) => {
  try {
    const { name, price, status } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: "Item name is required" });
    }

    const result = db.prepare(
      "INSERT INTO items (name, price, status) VALUES (?, ?, ?)"
    ).run(name, price || 0, status || "available");

    res.status(201).json({ 
      id: result.lastInsertRowid, 
      name,
      price: price || 0,
      status: status || "available"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /items - List all items
app.get("/items", (req, res) => {
  try {
    const items = db.prepare("SELECT * FROM items").all();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ CART ENDPOINTS ============

// POST /carts - Add items to cart (protected)
app.post("/carts", authMiddleware, (req, res) => {
  try {
    const { item_id } = req.body;
    const user_id = req.user.id;

    if (!item_id) {
      return res.status(400).json({ error: "item_id is required" });
    }

    // Check if item exists
    const item = db.prepare("SELECT * FROM items WHERE id = ?").get(item_id);
    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }

    // Get or create active cart for user
    let cart = db.prepare(
      "SELECT * FROM carts WHERE user_id = ? AND status = 'active'"
    ).get(user_id);

    if (!cart) {
      const cartResult = db.prepare(
        "INSERT INTO carts (user_id, status) VALUES (?, 'active')"
      ).run(user_id);
      cart = { id: cartResult.lastInsertRowid };
    }

    // Add item to cart
    db.prepare(
      "INSERT INTO cart_items (cart_id, item_id) VALUES (?, ?)"
    ).run(cart.id, item_id);

    // Get all cart items
    const cartItems = db.prepare(`
      SELECT ci.id, ci.cart_id, ci.item_id, i.name, i.price 
      FROM cart_items ci 
      JOIN items i ON ci.item_id = i.id 
      WHERE ci.cart_id = ?
    `).all(cart.id);

    res.json({ 
      message: "Item added to cart",
      cart_id: cart.id,
      items: cartItems
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /carts - List all carts
app.get("/carts", (req, res) => {
  try {
    const carts = db.prepare(`
      SELECT c.*, u.username,
        (SELECT GROUP_CONCAT(ci.item_id) FROM cart_items ci WHERE ci.cart_id = c.id) as item_ids
      FROM carts c
      JOIN users u ON c.user_id = u.id
    `).all();
    res.json(carts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /carts/me - Get current user's cart (protected)
app.get("/carts/me", authMiddleware, (req, res) => {
  try {
    const cart = db.prepare(
      "SELECT * FROM carts WHERE user_id = ? AND status = 'active'"
    ).get(req.user.id);

    if (!cart) {
      return res.json({ cart: null, items: [] });
    }

    const cartItems = db.prepare(`
      SELECT ci.id, ci.cart_id, ci.item_id, i.name, i.price 
      FROM cart_items ci 
      JOIN items i ON ci.item_id = i.id 
      WHERE ci.cart_id = ?
    `).all(cart.id);

    res.json({ cart, items: cartItems });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ ORDER ENDPOINTS ============

// POST /orders - Convert cart to order (protected)
app.post("/orders", authMiddleware, (req, res) => {
  try {
    const user_id = req.user.id;
    
    // Find active cart
    const cart = db.prepare(
      "SELECT * FROM carts WHERE user_id = ? AND status = 'active'"
    ).get(user_id);

    if (!cart) {
      return res.status(400).json({ error: "No active cart found" });
    }

    // Check if cart has items
    const cartItems = db.prepare(
      "SELECT * FROM cart_items WHERE cart_id = ?"
    ).all(cart.id);

    if (cartItems.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    // Create order
    const orderResult = db.prepare(
      "INSERT INTO orders (cart_id, user_id) VALUES (?, ?)"
    ).run(cart.id, user_id);

    // Mark cart as completed
    db.prepare("UPDATE carts SET status = 'completed' WHERE id = ?").run(cart.id);

    res.status(201).json({ 
      message: "Order placed successfully",
      order_id: orderResult.lastInsertRowid,
      cart_id: cart.id,
      items_count: cartItems.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /orders - List all orders
app.get("/orders", (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT o.*, u.username, c.status as cart_status
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN carts c ON o.cart_id = c.id
    `).all();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /orders/me - Get current user's orders (protected)
app.get("/orders/me", authMiddleware, (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT o.id, o.cart_id, o.created_at,
        (SELECT GROUP_CONCAT(i.name, ', ') 
         FROM cart_items ci 
         JOIN items i ON ci.item_id = i.id 
         WHERE ci.cart_id = o.cart_id) as items
      FROM orders o
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
    `).all(req.user.id);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
