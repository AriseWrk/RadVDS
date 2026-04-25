import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { logger } from "../utils/logger";

declare global {
  namespace Express {
    interface Request {
      user?: { id: string };
    }
  }
}

interface JwtPayload {
  sub: string;
  type: string;
  exp: number;
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "No token provided",
      });
    }

    const token = authHeader.substring(7);

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET ||
        "your-super-secret-jwt-key-change-in-production",
    ) as JwtPayload;

    if (decoded.type !== "access") {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Invalid token type",
      });
    }

    // Add user info to request
    req.user = {
      id: decoded.sub,
    };

    logger.info(`Authenticated request from user: ${decoded.sub}`);
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Token expired",
      });
    }

    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        error: "Unauthorized",
        message: "Invalid token",
      });
    }

    logger.error(`Auth middleware error: ${error}`);
    return res.status(500).json({
      error: "Internal Server Error",
      message: "Authentication error",
    });
  }
}
