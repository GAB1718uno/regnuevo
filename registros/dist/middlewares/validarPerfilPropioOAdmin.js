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
exports.validarPerfilPropioOAdmin = void 0;
const perfiles_1 = __importDefault(require("../models/perfiles"));
const validarAdmin_1 = require("./validarAdmin");
const validarPerfilPropioOAdmin = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return res.status(401).json({ ok: false, msg: "No autenticado" });
    }
    try {
        const perfil = yield perfiles_1.default.findByPk(req.params.id, {
            attributes: ["id", "usuarioId"],
        });
        if (!perfil) {
            return res.status(404).json({ ok: false, msg: "Perfil no encontrado" });
        }
        if (perfil.usuarioId === userId) {
            return next();
        }
        return (0, validarAdmin_1.validarAdmin)(req, res, next);
    }
    catch (_b) {
        return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
    }
});
exports.validarPerfilPropioOAdmin = validarPerfilPropioOAdmin;
//# sourceMappingURL=validarPerfilPropioOAdmin.js.map