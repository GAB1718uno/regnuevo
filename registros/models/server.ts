import cors from "cors";
import express, { Application } from "express";
import userRoutes from "../routes/usuarios";
import fallecidosRoutes from "../routes/fallecidos";
import uploadsRoutes from "../routes/uploads";
import sepulturaRoutes from "../routes/sepulturas";
import likesRoutes from "../routes/likes";
import futurosRoutes from "../routes/futuros";
import favoritosRoutes from "../routes/favoritos";
import perfilesRoutes from "../routes/perfiles";
import historiasRoutes from "../routes/historias";
import comentariosRoutes from "../routes/comentarios";
import db from "../db/connection";
import fileUpload from "express-fileupload";
import bodyParser from "body-parser";
import https from "https";
import http from "http";
import fs from "fs";

class Server {
  private app: Application;
  private port: number;

  constructor() {
    this.app = express();
    if (!process.env.SECRET_JWT_SEED) {
      throw new Error("La variable de entorno SECRET_JWT_SEED es obligatoria");
    }
    const configuredPort = Number(process.env.PORT || "4000");
    if (!Number.isInteger(configuredPort) || configuredPort < 1 || configuredPort > 65535) {
      throw new Error("La variable PORT debe ser un puerto válido");
    }
    this.port = configuredPort;

    this.dbConnection();
    this.middlewares();
    this.routes();
  }

  private async dbConnection() {
    try {
      console.log("➡️  Conectando a DB");
      await db.authenticate();
      console.log("✅ Autenticado correctamente con la base de datos");
      await db.sync({ alter: true });
      console.log("✅ Base de datos ONLINE");
    } catch {
      console.error("❌ No se pudo conectar a la base de datos");
      throw new Error("No se pudo conectar a la base de datos");
    }
  }

  private middlewares(): void {
    const configuredOrigins = (process.env.FRONTEND_ORIGINS || "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
    const allowedOrigins = new Set([
      "http://localhost:3000",
      "https://localhost:3000",
      ...configuredOrigins,
    ]);
    this.app.use(
      cors({
        origin: (origin, callback) => {
          if (!origin) return callback(null, true);
          if (allowedOrigins.has(origin)) return callback(null, true);
          callback(new Error("Origen no permitido por CORS"));
        },
        methods: "GET,POST,PUT,PATCH,DELETE",
        allowedHeaders: "Content-Type",
        credentials: true,
      })
    );
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(bodyParser.json({ limit: "50mb" }));
    this.app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));
    this.app.use(
      fileUpload({
        useTempFiles: true,
        tempFileDir: "/tmp/",
      })
    );
    this.app.use(express.static("public"));
  }

  private routes() {
    this.app.use("/api/usuarios", userRoutes);
    this.app.use("/api/muertos", fallecidosRoutes);
    this.app.use("/api/uploads", uploadsRoutes);
    this.app.use("/api/sepulturas", sepulturaRoutes);
    this.app.use("/api/likes", likesRoutes);
    this.app.use("/api/comentarios", comentariosRoutes);
    this.app.use("/api/futuros", futurosRoutes);
    this.app.use("/api/favoritos", favoritosRoutes);
    this.app.use("/api/perfiles", perfilesRoutes);
    this.app.use("/api/historias", historiasRoutes);
  }

  public listen() {
    const host = process.env.HOST || "127.0.0.1";
    const keyPath = process.env.SSL_KEY_PATH;
    const certPath = process.env.SSL_CERT_PATH;

    if (
      keyPath &&
      certPath &&
      fs.existsSync(keyPath) &&
      fs.existsSync(certPath)
    ) {
      const sslOptions = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      };

      https.createServer(sslOptions, this.app).listen(this.port, host, () => {
        console.log(`🚀 Servidor HTTPS en puerto ${this.port}`);
      });
    } else {
      if (keyPath || certPath) {
        console.warn("⚠️  Certificados SSL no encontrados. Iniciando servidor HTTP.");
      }
      http.createServer(this.app).listen(this.port, host, () => {
        console.log(`🚀 Servidor HTTP en puerto ${this.port}`);
      });
    }

    // Redirige HTTP a HTTPS (opcional pero recomendado)
    //express().use((req, res) => res.redirect(`https://${req.headers.host}${req.url}`)).listen(80);
}
}

export default Server;
