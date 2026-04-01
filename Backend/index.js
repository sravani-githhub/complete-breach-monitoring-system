import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import breachrouter from "./routes/breachroutes.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. MASTER CORS - This allows your browser to talk to the server
app.use(cors({
    origin: true, 
    credentials: true,
}));

app.use(express.json());

// 2. SERVE FRONTEND - This makes localhost:5000/dashboard.html work
// This allows you to access http://localhost:5000/index.html or /dashboard.html
app.use(express.static(path.join(__dirname, "../frontend")));

// 3. ROUTES
// The login logic (and jwt.sign) should be inside authRoutes.js
app.use("/api/auth", authRoutes);     
app.use("/api/breach", breachrouter);  

// 4. STATUS CHECK
app.get("/api/status", (req, res) => {
    res.json({ message: "Backend is running!" });
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`\n🚀 Server started on http://localhost:${PORT}`);
    console.log(`📡 Dashboard: http://localhost:${PORT}/dashboard.html\n`);
});