import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("cfo_mentor.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS smes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sector TEXT NOT NULL,
    credit_score INTEGER NOT NULL,
    onboarding_date TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sme_id INTEGER,
    amount REAL NOT NULL,
    face_value REAL NOT NULL,
    discount_rate REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    issue_date TEXT DEFAULT CURRENT_TIMESTAMP,
    due_date TEXT NOT NULL,
    FOREIGN KEY(sme_id) REFERENCES smes(id)
  );

  CREATE TABLE IF NOT EXISTS macro_factors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    factor_name TEXT NOT NULL,
    value REAL NOT NULL,
    trend TEXT NOT NULL,
    last_updated TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed initial data if empty
const smeCount = db.prepare("SELECT COUNT(*) as count FROM smes").get() as { count: number };
if (smeCount.count === 0) {
  const insertSme = db.prepare("INSERT INTO smes (name, sector, credit_score) VALUES (?, ?, ?)");
  insertSme.run("Logistics Pro", "Logistics", 85);
  insertSme.run("SaaS Flow", "SaaS", 92);
  insertSme.run("AgriTech Solutions", "Agri-tech", 78);

  const insertInvoice = db.prepare("INSERT INTO invoices (sme_id, amount, face_value, discount_rate, due_date) VALUES (?, ?, ?, ?, ?)");
  insertInvoice.run(1, 45000, 50000, 0.10, "2026-04-20");
  insertInvoice.run(2, 95000, 100000, 0.05, "2026-05-15");
  insertInvoice.run(3, 28000, 30000, 0.07, "2026-03-30");

  const insertMacro = db.prepare("INSERT INTO macro_factors (factor_name, value, trend) VALUES (?, ?, ?)");
  insertMacro.run("Central Bank Interest Rate", 4.5, "Stable");
  insertMacro.run("GDP Growth (Annualized)", 2.1, "Upward");
  insertMacro.run("Industry Liquidity Index", 0.65, "Downward");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/kpis", (req, res) => {
    const invoices = db.prepare("SELECT * FROM invoices").all() as any[];
    const smes = db.prepare("SELECT * FROM smes").all() as any[];
    
    const totalFaceValue = invoices.reduce((sum, inv) => sum + inv.face_value, 0);
    const totalAmount = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    const yieldSpread = totalFaceValue > 0 ? ((totalFaceValue - totalAmount) / totalFaceValue) * 100 : 0;
    
    // Mocking some dynamic KPIs for the demo
    res.json({
      invoiceTurnoverRate: 12.4,
      yieldSpreadActual: yieldSpread.toFixed(2),
      yieldSpreadTarget: 8.5,
      defaultRate: 1.2,
      smeOnboardingGrowth: 15.5,
      investorSatisfaction: 94,
      activeSmes: smes.length,
      totalPortfolioValue: totalFaceValue
    });
  });

  app.get("/api/invoices", (req, res) => {
    const invoices = db.prepare(`
      SELECT i.*, s.name as sme_name, s.sector as sme_sector 
      FROM invoices i 
      JOIN smes s ON i.sme_id = s.id
    `).all();
    res.json(invoices);
  });

  app.get("/api/macro", (req, res) => {
    const factors = db.prepare("SELECT * FROM macro_factors").all();
    res.json(factors);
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
    console.log(`CFO MENTOR Server running on http://localhost:${PORT}`);
  });
}

startServer();
