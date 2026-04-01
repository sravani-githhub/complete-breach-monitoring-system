import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// --- THE SECRET KEY (Must match isAuth.js) ---
const SECRET_KEY = "MY_PROJECT_SECRET";

// SIGNUP ROUTE
router.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: { name, email, password: hashedPassword }
        });
        res.status(201).json({ message: "User created successfully" });
    } catch (error) {
        res.status(400).json({ message: "User already exists or database error" });
    }
});

// LOGIN ROUTE
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(401).json({ message: "Invalid email or password" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

        // --- GENERATING THE TOKEN ---
        const token = jwt.sign(
            { id: user.id, email: user.email }, 
            SECRET_KEY, 
            { expiresIn: '24h' }
        );

        res.json({ token, message: "Login successful" });
    } catch (error) {
        res.status(500).json({ message: "Server error during login" });
    }
});

export default router;