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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const usuarios_1 = __importDefault(require("../routes/usuarios"));
const fallecidos_1 = __importDefault(require("../routes/fallecidos"));
const uploads_1 = __importDefault(require("../routes/uploads"));
const sepulturas_1 = __importDefault(require("../routes/sepulturas"));
const likes_1 = __importDefault(require("../routes/likes"));
const futuros_1 = __importDefault(require("../routes/futuros"));
const favoritos_1 = __importDefault(require("../routes/favoritos"));
const perfiles_1 = __importDefault(require("../routes/perfiles"));
const historias_1 = __importDefault(require("../routes/historias"));
const comentarios_1 = __importDefault(require("../routes/comentarios"));
const connection_1 = __importDefault(require("../db/connection"));
const express_fileupload_1 = __importDefault(require("express-fileupload"));
const body_parser_1 = __importDefault(require("body-parser"));
const https_1 = __importDefault(require("https"));
const http_1 = __importDefault(require("http"));
const fs_1 = __importDefault(require("fs"));
class Server {
    constructor() {
        this.app = (0, express_1.default)();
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
    dbConnection() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log("➡️  Conectando a DB");
                yield connection_1.default.authenticate();
                console.log("✅ Autenticado correctamente con la base de datos");
                yield connection_1.default.sync({ alter: true });
                console.log("✅ Base de datos ONLINE");
            }
            catch (_a) {
                console.error("❌ No se pudo conectar a la base de datos");
                throw new Error("No se pudo conectar a la base de datos");
            }
        });
    }
    middlewares() {
        const configuredOrigins = (process.env.FRONTEND_ORIGINS || "")
            .split(",")
            .map((origin) => origin.trim())
            .filter(Boolean);
        const allowedOrigins = new Set([
            "http://localhost:3000",
            "https://localhost:3000",
            ...configuredOrigins,
        ]);
        this.app.use((0, cors_1.default)({
            origin: (origin, callback) => {
                if (!origin)
                    return callback(null, true);
                if (allowedOrigins.has(origin))
                    return callback(null, true);
                callback(new Error("Origen no permitido por CORS"));
            },
            methods: "GET,POST,PUT,PATCH,DELETE",
            allowedHeaders: "Content-Type",
            credentials: true,
        }));
        this.app.use(express_1.default.json());
        this.app.use(express_1.default.urlencoded({ extended: true }));
        this.app.use(body_parser_1.default.json({ limit: "50mb" }));
        this.app.use(body_parser_1.default.urlencoded({ extended: true, limit: "50mb" }));
        this.app.use((0, express_fileupload_1.default)({
            useTempFiles: true,
            tempFileDir: "/tmp/",
        }));
        this.app.use(express_1.default.static("public"));
    }
    routes() {
        this.app.use("/api/usuarios", usuarios_1.default);
        this.app.use("/api/muertos", fallecidos_1.default);
        this.app.use("/api/uploads", uploads_1.default);
        this.app.use("/api/sepulturas", sepulturas_1.default);
        this.app.use("/api/likes", likes_1.default);
        this.app.use("/api/comentarios", comentarios_1.default);
        this.app.use("/api/futuros", futuros_1.default);
        this.app.use("/api/favoritos", favoritos_1.default);
        this.app.use("/api/perfiles", perfiles_1.default);
        this.app.use("/api/historias", historias_1.default);
    }
    listen() {
        const host = process.env.HOST || "127.0.0.1";
        const keyPath = process.env.SSL_KEY_PATH;
        const certPath = process.env.SSL_CERT_PATH;
        if (keyPath &&
            certPath &&
            fs_1.default.existsSync(keyPath) &&
            fs_1.default.existsSync(certPath)) {
            const sslOptions = {
                key: fs_1.default.readFileSync(keyPath),
                cert: fs_1.default.readFileSync(certPath),
            };
            https_1.default.createServer(sslOptions, this.app).listen(this.port, host, () => {
                console.log(`🚀 Servidor HTTPS en puerto ${this.port}`);
            });
        }
        else {
            if (keyPath || certPath) {
                console.warn("⚠️  Certificados SSL no encontrados. Iniciando servidor HTTP.");
            }
            http_1.default.createServer(this.app).listen(this.port, host, () => {
                console.log(`🚀 Servidor HTTP en puerto ${this.port}`);
            });
        }
        // Redirige HTTP a HTTPS (opcional pero recomendado)
        //express().use((req, res) => res.redirect(`https://${req.headers.host}${req.url}`)).listen(80);
    }
}
exports.default = Server;
//# sourceMappingURL=server.js.map