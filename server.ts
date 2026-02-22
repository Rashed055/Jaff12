import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("ecommerce.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT,
    image TEXT
  )
`);

// Seed data if empty
const count = db.prepare("SELECT count(*) as count FROM products").get() as { count: number };
if (count.count === 0) {
  const insert = db.prepare("INSERT INTO products (name, description, price, category, image) VALUES (?, ?, ?, ?, ?)");
  const products = [
    ["স্মার্টফোন এক্স১", "অত্যাধুনিক ফিচারের স্মার্টফোন", 25000, "Electronics", "https://picsum.photos/seed/phone/400/300"],
    ["ল্যাপটপ প্রো", "কাজের জন্য সেরা ল্যাপটপ", 55000, "Electronics", "https://picsum.photos/seed/laptop/400/300"],
    ["হেডফোন নয়েজ-ক্যানসেলিং", "সেরা সাউন্ড কোয়ালিটি", 5000, "Accessories", "https://picsum.photos/seed/headphones/400/300"],
    ["স্মার্ট ওয়াচ", "আপনার স্বাস্থ্যের খেয়াল রাখতে", 3500, "Accessories", "https://picsum.photos/seed/watch/400/300"],
    ["ক্যামেরা ডিএসএলআর", "প্রফেশনাল ফটোগ্রাফির জন্য", 45000, "Electronics", "https://picsum.photos/seed/camera/400/300"],
    ["ব্লুটুথ স্পিকার", "পার্টির জন্য সেরা স্পিকার", 2500, "Accessories", "https://picsum.photos/seed/speaker/400/300"]
  ];
  for (const p of products) {
    insert.run(...p);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products").all();
    res.json(products);
  });

  app.get("/api/products/search", (req, res) => {
    const q = req.query.q as string;
    const products = db.prepare("SELECT * FROM products WHERE name LIKE ? OR description LIKE ?").all(`%${q}%`, `%${q}%`);
    res.json(products);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
