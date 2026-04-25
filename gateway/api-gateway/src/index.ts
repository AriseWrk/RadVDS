import express, { Application, Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import morgan from "morgan";
import dotenv from "dotenv";
import { createProxyMiddleware } from "http-proxy-middleware";
import rateLimit from "express-rate-limit";
import http from "http";

import { logger } from "./utils/logger";
import { errorHandler } from "./middleware/errorHandler";
import { authMiddleware } from "./middleware/auth";
import { healthCheck } from "./routes/health";

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// SECURITY MIDDLEWARES
// ==========================================

// Helmet - Security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
);

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    maxAge: 86400,
  }),
);

// Compression
app.use(compression());

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Logging
app.use(
  morgan("combined", {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }),
);

// ==========================================
// RATE LIMITING
// ==========================================

// Skip rate limiting for authenticated admin requests
const skipRateLimitForAuth = (req: Request) => {
  return !!req.headers.authorization;
};

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipRateLimitForAuth,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: "Too many authentication requests, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipRateLimitForAuth,
});

app.use("/api", generalLimiter);
app.use("/api/auth", authLimiter);

// ==========================================
// ROUTES
// ==========================================

// Health check
app.get("/health", healthCheck);

// Root endpoint
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "AriseLit API Gateway",
    version: "1.0.0",
    status: "running",
    timestamp: new Date().toISOString(),
  });
});

// API routes — manual proxy for auth service
function createAuthProxy(targetUrl: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const target = new URL(targetUrl);
    const path = req.originalUrl;

    logger.info(
      `Proxying to auth service: ${req.method} ${path} -> ${target.protocol}//${target.host}${path}`,
    );

    const {
      host,
      connection,
      "content-length": contentLength,
      "transfer-encoding": te,
      ...reqHeaders
    } = req.headers as Record<string, string>;

    const proxyReq = http.request({
      hostname: target.hostname,
      port: target.port
        ? parseInt(target.port)
        : target.protocol === "https:"
          ? 443
          : 80,
      path,
      method: req.method,
      headers: {
        ...reqHeaders,
        host: target.host,
      },
    });

    proxyReq.on("response", (proxyRes) => {
      res.writeHead(
        proxyRes.statusCode!,
        proxyRes.statusMessage,
        proxyRes.headers,
      );
      proxyRes.pipe(res, { end: true });
    });

    proxyReq.on("error", (err) => {
      logger.error(`Auth service error: ${err.message}`);
      if (!res.headersSent) {
        res.status(503).json({
          error: "Service unavailable",
          message: "Auth service is currently unavailable",
        });
      }
    });

    // Send body - express already parsed it as JSON
    if (req.body && Object.keys(req.body).length > 0) {
      const bodyData = JSON.stringify(req.body);
      proxyReq.setHeader("Content-Type", "application/json");
      proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
      proxyReq.write(bodyData);
    }
    proxyReq.end();
  };
}

const authTarget = process.env.AUTH_SERVICE_URL || "http://auth-service:8000";
app.use("/api/auth", createAuthProxy(authTarget));

// Protected routes (require authentication)
app.use(
  "/api/users",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.USERS_SERVICE_URL || "http://localhost:8001",
    changeOrigin: true,
  }),
);

app.use(
  "/api/data",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.DATA_SERVICE_URL || "http://localhost:8002",
    changeOrigin: true,
  }),
);

// Accounting service routes (protected)
app.use(
  "/api/accounting",
  authMiddleware,
  createProxyMiddleware({
    target:
      process.env.ACCOUNTING_SERVICE_URL || "http://accounting-service:8002",
    changeOrigin: true,
    pathRewrite: {
      "^/api/accounting": "/api/v1",
    },
  }),
);

// Designer service routes (protected)
app.use(
  "/api/designer",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.DESIGNER_SERVICE_URL || "http://designer-service:8003",
    changeOrigin: true,
    pathRewrite: {
      "^/api/designer": "/api/v1",
    },
  }),
);

// ==========================================
// ERROR HANDLING
// ==========================================

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.url} not found`,
  });
});

// Error handler
app.use(errorHandler);

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
  logger.info(`🚀 API Gateway running on port ${PORT}`);
  logger.info(`📝 Environment: ${process.env.NODE_ENV || "development"}`);
  logger.info(
    `🔗 Auth Service: ${process.env.AUTH_SERVICE_URL || "http://localhost:8000"}`,
  );
});

export default app;
