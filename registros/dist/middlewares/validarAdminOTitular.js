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
exports.validarTitularEnActualizacionFoto = exports.validarTitularEnCreacionFallecido = exports.validarTitularDeFallecido = exports.validarTitularDeSepultura = void 0;
const usuario_1 = __importDefault(require("../models/usuario"));
const sepultura_1 = __importDefault(require("../models/sepultura"));
const fallecido_1 = __importDefault(require("../models/fallecido"));
const roles_1 = require("../helpers/roles");
function loadAuthenticatedUser(req, res) {
    var _a, _b;
    return __awaiter(this, void 0, void 0, function* () {
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId) {
            res.status(401).json({ ok: false, msg: "No autenticado" });
            return null;
        }
        const usuario = yield usuario_1.default.findByPk(userId, {
            attributes: ["id", "rol", "estado"],
        });
        if (!usuario || String(usuario.estado) === "0") {
            res.status(401).json({ ok: false, msg: "No autenticado" });
            return null;
        }
        if (req.user) {
            req.user.rol = (_b = usuario.rol) !== null && _b !== void 0 ? _b : undefined;
        }
        return usuario;
    });
}
const validarTitularDeSepultura = (paramName = "id") => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const usuario = yield loadAuthenticatedUser(req, res);
            if (!usuario)
                return;
            if ((0, roles_1.isAdminRole)(usuario.rol)) {
                return next();
            }
            if (!(0, roles_1.isTitularRole)(usuario.rol)) {
                return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
            }
            const sepulturaId = Number(req.params[paramName]);
            if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
                return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
            }
            const sepultura = yield sepultura_1.default.findByPk(sepulturaId, {
                attributes: ["id", "titularId"],
            });
            if (!sepultura) {
                return res.status(404).json({ ok: false, msg: "La sepultura seleccionada no existe" });
            }
            if (!(0, roles_1.canManageSepultura)({ id: usuario.id, rol: usuario.rol }, sepultura)) {
                return res.status(403).json({
                    ok: false,
                    msg: "Solo puedes administrar tu propia sepultura",
                });
            }
            return next();
        }
        catch (error) {
            console.error("Error al comprobar titularidad de sepultura:", error);
            return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
        }
    });
};
exports.validarTitularDeSepultura = validarTitularDeSepultura;
const validarTitularDeFallecido = (source = "param", fieldName = "id") => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        try {
            const usuario = yield loadAuthenticatedUser(req, res);
            if (!usuario)
                return;
            if ((0, roles_1.isAdminRole)(usuario.rol)) {
                return next();
            }
            if (!(0, roles_1.isTitularRole)(usuario.rol)) {
                return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
            }
            const rawId = source === "param" ? req.params[fieldName] : (_a = req.body) === null || _a === void 0 ? void 0 : _a[fieldName];
            const fallecidoId = Number(rawId);
            if (!Number.isSafeInteger(fallecidoId) || fallecidoId <= 0) {
                return res.status(400).json({ ok: false, msg: "Identificador de fallecido no válido" });
            }
            const fallecido = yield fallecido_1.default.findByPk(fallecidoId, {
                attributes: ["id", "sepulturaId"],
            });
            if (!fallecido) {
                return res.status(404).json({ ok: false, msg: "Fallecido no encontrado" });
            }
            if (!fallecido.sepulturaId) {
                return res.status(403).json({
                    ok: false,
                    msg: "Este fallecido no está vinculado a tu sepultura",
                });
            }
            const sepultura = yield sepultura_1.default.findByPk(fallecido.sepulturaId, {
                attributes: ["id", "titularId"],
            });
            if (!(0, roles_1.canManageSepultura)({ id: usuario.id, rol: usuario.rol }, sepultura)) {
                return res.status(403).json({
                    ok: false,
                    msg: "Solo puedes administrar fallecidos de tu propia sepultura",
                });
            }
            return next();
        }
        catch (error) {
            console.error("Error al comprobar titularidad de fallecido:", error);
            return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
        }
    });
};
exports.validarTitularDeFallecido = validarTitularDeFallecido;
const validarTitularEnCreacionFallecido = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const usuario = yield loadAuthenticatedUser(req, res);
        if (!usuario)
            return;
        if ((0, roles_1.isAdminRole)(usuario.rol)) {
            return next();
        }
        if (!(0, roles_1.isTitularRole)(usuario.rol)) {
            return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
        }
        const sepulturaId = Number((_a = req.body) === null || _a === void 0 ? void 0 : _a.sepulturaId);
        if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
            return res.status(400).json({
                ok: false,
                msg: "Debes indicar la sepultura de la que eres titular",
            });
        }
        const sepultura = yield sepultura_1.default.findByPk(sepulturaId, {
            attributes: ["id", "titularId"],
        });
        if (!sepultura) {
            return res.status(404).json({ ok: false, msg: "La sepultura indicada no existe" });
        }
        if (!(0, roles_1.canManageSepultura)({ id: usuario.id, rol: usuario.rol }, sepultura)) {
            return res.status(403).json({
                ok: false,
                msg: "Solo puedes añadir fallecidos en tu propia sepultura",
            });
        }
        return next();
    }
    catch (error) {
        console.error("Error al validar creación de fallecido por titular:", error);
        return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
    }
});
exports.validarTitularEnCreacionFallecido = validarTitularEnCreacionFallecido;
const validarTitularEnActualizacionFoto = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const tipo = String(req.params.tipo || "").toLowerCase();
    if (tipo === "fallecidos") {
        return (0, exports.validarTitularDeFallecido)("param", "id")(req, res, next);
    }
    if (tipo === "sepulturas") {
        return (0, exports.validarTitularDeSepultura)("id")(req, res, next);
    }
    const usuario = yield loadAuthenticatedUser(req, res);
    if (!usuario)
        return;
    if (!(0, roles_1.isAdminRole)(usuario.rol)) {
        return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
    }
    return next();
});
exports.validarTitularEnActualizacionFoto = validarTitularEnActualizacionFoto;
//# sourceMappingURL=validarAdminOTitular.js.map