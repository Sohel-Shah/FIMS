"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = exports.register = void 0;
const client_1 = require("@prisma/client");
const authUtils_1 = require("../utils/authUtils");
console.log("DEBUG: CWD:", process.cwd());
console.log("DEBUG: DATABASE_URL:", process.env.DATABASE_URL);
if (process.env.DATABASE_URL) {
    console.log("DEBUG: URL First char:", process.env.DATABASE_URL[0]);
    console.log("DEBUG: URL Last char:", process.env.DATABASE_URL[process.env.DATABASE_URL.length - 1]);
}
const prisma = new client_1.PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
    datasources: {
        db: {
            url: process.env.DATABASE_URL,
        },
    },
});
// REGISTER (Creates User AND Faculty Profile)
const register = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password, firstName, lastName, department } = req.body;
        // 1. Check if user already exists
        const existingUser = yield prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "User with this email already exists" });
        }
        // 2. Hash the password
        const hashedPassword = yield (0, authUtils_1.hashPassword)(password);
        // 3. Transaction: Create User AND Profile simultaneously
        // This ensures we never have a user without a profile
        const result = yield prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            // Step A: Create the User Login
            const user = yield tx.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    role: "FACULTY", // Default role for public registration
                },
            });
            // Step B: Create the Empty Faculty Profile linked to this User
            yield tx.facultyProfile.create({
                data: {
                    userId: user.id,
                    empId: `EMP-${Date.now()}`, // Temporary Employee ID (Admin can update later)
                    firstName: firstName || "New",
                    lastName: lastName || "Faculty",
                    department: department || "General Engineering",
                    designation: "Assistant Professor", // Default designation
                    dateOfJoining: new Date(),
                },
            });
            return user;
        }));
        res.status(201).json({ message: "Registration successful. Please login.", userId: result.id });
    }
    catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ message: "Server error during registration", error });
    }
});
exports.register = register;
// LOGIN
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        // 1. Find User
        const user = yield prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        // 2. Check Password
        const isMatch = yield (0, authUtils_1.comparePassword)(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        // 3. Generate Token
        const token = (0, authUtils_1.generateToken)(user.id, user.role);
        // 4. Send back Info (exclude password)
        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
            },
        });
    }
    catch (error) {
        console.error("LOGIN ERROR:", error);
        console.error("LOGIN ERROR MESSAGE:", error.message);
        res.status(500).json({ message: "Server error during login", error: { name: error.name, message: error.message, code: error.code } });
    }
});
exports.login = login;
