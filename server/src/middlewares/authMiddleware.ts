// src/middlewares/authMiddleware.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "super_secure_secret_key_change_me";

// Define what the User inside the Request looks like
export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: string;
  };
}

export const protect = (req: AuthRequest, res: Response, next: NextFunction) => {
  // 1. Get token from header (Format: "Bearer <token>")
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided, authorization denied" });
  }

  const token = authHeader.split(" ")[1];

  try {
    // 2. Verify Token
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role: string };

    // 3. Attach user info to the request object
    req.user = decoded;

    next(); // Pass control to the next function (the Controller)
  } catch (error) {
    res.status(401).json({ message: "Token is not valid" });
  }
};

// Role-Based Authorization
export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Access denied: Requires one of the following roles: ${roles.join(", ")}` });
    }
    next();
  };
};

// Optional: Admin Only Middleware (Legacy support, prefer authorize)
export const adminOnly = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== "ADMIN" && req.user?.role !== "SUPERADMIN") {
    return res.status(403).json({ message: "Access denied: Admins only" });
  }
  next();
};