"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const joi_1 = __importDefault(require("joi"));
const router = (0, express_1.Router)();
const registerSchema = joi_1.default.object({
    name: joi_1.default.string().required(),
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().min(6).required(),
    role: joi_1.default.string().valid('student', 'staff', 'admin').default('student')
});
const loginSchema = joi_1.default.object({
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().required()
});
router.post('/register', async (req, res) => {
    const { error, value } = registerSchema.validate(req.body);
    if (error)
        return res.status(400).json({ message: error.message });
    const { name, email, password, role } = value;
    try {
        const existing = await User_1.User.findOne({ email });
        if (existing)
            return res.status(409).json({ message: 'User already exists' });
        const passwordHash = await bcryptjs_1.default.hash(password, 10);
        const user = new User_1.User({ name, email, passwordHash, role });
        await user.save();
        const token = jsonwebtoken_1.default.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
        res.status(201).json({ token, user: { id: user._id, name, email, role } });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
router.post('/login', async (req, res) => {
    const { error, value } = loginSchema.validate(req.body);
    if (error)
        return res.status(400).json({ message: error.message });
    const { email, password } = value;
    try {
        const user = await User_1.User.findOne({ email });
        if (!user)
            return res.status(401).json({ message: 'Invalid credentials' });
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch)
            return res.status(401).json({ message: 'Invalid credentials' });
        const token = jsonwebtoken_1.default.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
