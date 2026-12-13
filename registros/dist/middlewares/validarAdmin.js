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
exports.validarAdmin = void 0;
const usuario_1 = __importDefault(require("../models/usuario"));
const roles_1 = require("../helpers/roles");
const validarAdmin = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const usuario = yield usuario_1.default.findByPk((_a = req.user) === null || _a === void 0 ? void 0 : _a.id, {
            attributes: ["id", "rol", "estado"],
        });
        if (!usuario || String(usuario.estado) === "0") {
            return res.status(401).json({ ok: false, msg: "No autenticado" });
        }
        if (!(0, roles_1.isAdminRole)(usuario.rol)) {
            return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
        }
        if (req.user) {
            req.user.rol = (_b = usuario.rol) !== null && _b !== void 0 ? _b : undefined;
        }
        return next();
    }
    catch (_c) {
        return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
    }
});
exports.validarAdmin = validarAdmin;
//# sourceMappingURL=validarAdmin.js.map