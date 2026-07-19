"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminOnly = exports.protect = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || "super_secure_secret_key_change_me";
const protect = (req, res, next) => {
    // 1. Get token from header (Format: "Bearer <token>")
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "No token provided, authorization denied" });
    }
    const token = authHeader.split(" ")[1];
    try {
        // 2. Verify Token
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        // 3. Attach user info to the request object
        req.user = decoded;
        next(); // Pass control to the next function (the Controller)
    }
    catch (error) {
        res.status(401).json({ message: "Token is not valid" });
    }
};
exports.protect = protect;
// Optional: Admin Only Middleware
const adminOnly = (req, res, next) => {
    var _a;
    if (((_a = req.user) === null || _a === void 0 ? void 0 : _a.role) !== "ADMIN") {
        return res.status(403).json({ message: "Access denied: Admins only" });
    }
    next();
};
exports.adminOnly = adminOnly;
