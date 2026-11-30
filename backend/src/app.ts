import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import router from "./router";
import routerAdmin from "./router-admin";
import { MORGAN_FORMAT } from "./libs/config";
import Errors, { HttpCode, Message } from "./libs/Errors";

const srcDir = path.resolve(process.cwd(), "src");
const frontendBuild = path.resolve(process.cwd(), "../frontend/build");

/** 1-ENTRANCE **/
const app = express();
app.disable("x-powered-by");
app.use(
  helmet({
    // Frontend dev server boshqa portda: rasmlar cross-origin yuklanadi.
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        // Payments: Toss Payments SDK/window and PayPal buttons load from their own domains.
        "script-src": ["'self'", "'unsafe-inline'", "https://js.tosspayments.com", "https://*.paypal.com"],
        "frame-src": ["'self'", "https://*.tosspayments.com", "https://*.paypal.com"],
        "connect-src": ["'self'", "https://*.tosspayments.com", "https://*.paypal.com"],
        "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
        "img-src": ["'self'", "data:", "blob:", "https://*.paypal.com", "https://*.paypalobjects.com"],
      },
    },
  }),
);
app.use(express.static(path.join(srcDir, "public")));
app.use("/uploads", express.static("./uploads"));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(express.json({ limit: "1mb" }));
app.use(cors({ credentials: true, origin: true }));
app.use(cookieParser());
app.use(morgan(MORGAN_FORMAT));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  }),
);

/** 2-SESSIONS **/
// JWT "accessToken" httpOnly cookie'da; sessiya yozuvlari Auth modelida (MongoDB).

/** 3-VIEWS **/
app.set("views", path.join(srcDir, "views"));
app.set("view engine", "ejs");

/** 4-ROUTERS **/
app.use("/admin", routerAdmin); // SSR: EJS
app.use("/", router); // SPA: REACT

// Production: React build'ni shu server tarqatadi.
if (fs.existsSync(frontendBuild)) {
  app.use(express.static(frontendBuild));
  app.get("*", (req, res) => res.sendFile(path.join(frontendBuild, "index.html")));
}

// Multer va kutilmagan xatolar ham Errors ko'rinishida qaytadi.
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  console.log("Error, app:", err);
  if (err instanceof Errors) return res.status(err.code).json(err);
  if ((err as { name?: string })?.name === "MulterError") {
    const error = new Errors(HttpCode.BAD_REQUEST, Message.UPLOAD_FAILED);
    return res.status(error.code).json(error);
  }
  res.status(Errors.standard.code).json(Errors.standard);
});

export default app;
