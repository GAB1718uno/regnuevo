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
exports.validarJWT = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const usuario_1 = __importDefault(require("../models/usuario"));
const validarJWT = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const authorization = req.get("authorization");
    const bearerToken = (_a = authorization === null || authorization === void 0 ? void 0 : authorization.match(/^Bearer\s+(.+)$/i)) === null || _a === void 0 ? void 0 : _a[1];
    const token = bearerToken || req.get("x-token");
    if (!token) {
        return res.status(401).json({ ok: false, msg: "No autenticado" });
    }
    const secret = process.env.SECRET_JWT_SEED;
    if (!secret) {
        return res.status(500).json({ ok: false, msg: "Error de configuración de autenticación" });
    }
    let decoded;
    try {
        decoded = jsonwebtoken_1.default.verify(token, secret, { algorithms: ["HS256"] });
    }
    catch (_b) {
        return res.status(401).json({ ok: false, msg: "Token inválido" });
    }
    if (typeof decoded === "string") {
        return res.status(401).json({ ok: false, msg: "Token inválido" });
    }
    const subject = decoded.sub;
    if ((typeof subject !== "string" &&
        !(typeof subject === "number" && Number.isSafeInteger(subject))) ||
        !String(subject).trim()) {
        return res.status(401).json({ ok: false, msg: "Token inválido" });
    }
    const userId = String(subject);
    try {
        const usuario = yield usuario_1.default.findByPk(userId, {
            attributes: ["id", "estado"],
        });
        if (!usuario || String(usuario.estado) === "0") {
            return res.status(401).json({ ok: false, msg: "Token inválido" });
        }
        req.user = { id: userId };
        req.uid = userId;
        return next();
    }
    catch (_c) {
        return res.status(500).json({ ok: false, msg: "Error al validar la sesión" });
    }
});
exports.validarJWT = validarJWT;
//# sourceMappingURL=validarJWT.js.map