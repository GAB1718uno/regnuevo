"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
exports.deleteUsuario = exports.actualizarPassword = exports.actualizarAvatar = exports.actualizarUsuario = exports.crearUsuario = exports.obtenerUsuario = exports.obtenerUsuarios = exports.revalidarToken = exports.comprobarLogin = void 0;
const usuario_1 = __importDefault(require("../models/usuario"));
const bcrypt = __importStar(require("bcrypt"));
const jwt_1 = __importDefault(require("../helpers/jwt"));
const comprobarLogin = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { email, password } = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ ok: false, msg: "Credenciales no válidas" });
    }
    try {
        const usuario = yield usuario_1.default.findOne({ where: { email: email.trim().toLowerCase() } });
        const validPassword = (usuario === null || usuario === void 0 ? void 0 : usuario.password)
            ? yield bcrypt.compare(password, usuario.password)
            : false;
        if (!usuario || !validPassword || String(usuario.estado) === "0") {
            return res.status(401).json({ ok: false, msg: "Credenciales no válidas" });
        }
        const token = yield (0, jwt_1.default)(usuario.id, usuario.usuario, usuario.email, usuario.avatar || "");
        return res.status(200).json({
            ok: true,
            uid: usuario.id,
            name: usuario.usuario,
            email: usuario.email,
            avatar: usuario.avatar,
            token,
        });
    }
    catch (error) {
        console.error("Error al autenticar usuario:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.comprobarLogin = comprobarLogin;
const revalidarToken = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    const uid = (_b = req.user) === null || _b === void 0 ? void 0 : _b.id;
    if (!uid) {
        return res.status(401).json({ ok: false, msg: "No autenticado" });
    }
    try {
        const usuario = yield usuario_1.default.findByPk(uid);
        if (!usuario || String(usuario.estado) === "0") {
            return res.status(401).json({ ok: false, msg: "Sesión no válida" });
        }
        const token = yield (0, jwt_1.default)(usuario.id, usuario.usuario, usuario.email, usuario.avatar || "");
        return res.status(200).json({
            ok: true,
            uid: usuario.id,
            name: usuario.usuario,
            email: usuario.email,
            avatar: usuario.avatar,
            token,
        });
    }
    catch (error) {
        console.error("Error al renovar sesión:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.revalidarToken = revalidarToken;
const obtenerUsuarios = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const usuarios = yield usuario_1.default.findAll({ attributes: { exclude: ["password"] } });
    res.json(usuarios);
});
exports.obtenerUsuarios = obtenerUsuarios;
const obtenerUsuario = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const usuario = yield usuario_1.default.findByPk(id, {
        attributes: { exclude: ["password"] },
    });
    try {
        if (usuario) {
            res.json(usuario);
            /* res.status(200).json({
                ok:true,
                usuario
                }) */
        }
        else {
            res.status(404).json({
                msg: `No existe un usuario con este ID`
            });
        }
    }
    catch (error) {
        res.status(500).json({
            msg: `Hable con administrador`
        });
    }
});
exports.obtenerUsuario = obtenerUsuario;
const crearUsuario = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _c;
    const { usuario: nombreUsuario, email, password } = (_c = req.body) !== null && _c !== void 0 ? _c : {};
    if (typeof nombreUsuario !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string") {
        return res.status(400).json({ ok: false, msg: "Datos de registro no válidos" });
    }
    try {
        const usuario = yield usuario_1.default.create({
            usuario: nombreUsuario.trim(),
            email: email.trim().toLowerCase(),
            password: yield bcrypt.hash(password, 10),
            rol: "rolUsuario",
            estado: "1",
        });
        const token = yield (0, jwt_1.default)(usuario.id, usuario.usuario, usuario.email, usuario.avatar || "");
        return res.status(201).json({
            ok: true,
            msg: "Usuario creado con éxito",
            uid: usuario.id,
            name: usuario.usuario,
            email: usuario.email,
            avatar: usuario.avatar,
            token,
        });
    }
    catch (error) {
        console.error("Error al crear usuario:", error);
        return res.status(500).json({
            ok: false,
            msg: "No se pudo completar el registro",
        });
    }
});
exports.crearUsuario = crearUsuario;
const actualizarUsuario = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const usuario = yield usuario_1.default.findByPk(id);
        if (!usuario) {
            return res.status(404).json({ ok: false, msg: "No existe usuario con el ID" });
        }
        const updates = {};
        const { usuario: nombreUsuario, email, password, rol, estado } = req.body;
        if (nombreUsuario !== undefined)
            updates.usuario = nombreUsuario.trim();
        if (email !== undefined)
            updates.email = email.trim().toLowerCase();
        if (password)
            updates.password = yield bcrypt.hash(password, 10);
        if (rol !== undefined)
            updates.rol = rol;
        if (estado !== undefined)
            updates.estado = String(estado);
        yield usuario.update(updates);
        usuario.password = undefined;
        return res.json(usuario);
    }
    catch (error) {
        console.error("Error al actualizar usuario:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.actualizarUsuario = actualizarUsuario;
const actualizarAvatar = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _d, _e;
    const userId = (_d = req.user) === null || _d === void 0 ? void 0 : _d.id;
    const { avatar } = (_e = req.body) !== null && _e !== void 0 ? _e : {};
    if (!userId || typeof avatar !== "string") {
        return res.status(400).json({ ok: false, msg: "Avatar no válido" });
    }
    try {
        const usuario = yield usuario_1.default.findByPk(userId);
        if (!usuario) {
            return res.status(404).json({ ok: false, msg: "No existe el usuario" });
        }
        yield usuario.update({ avatar });
        return res.json({ ok: true, avatar: usuario.avatar });
    }
    catch (error) {
        console.error("Error al actualizar avatar:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.actualizarAvatar = actualizarAvatar;
const actualizarPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _f, _g;
    const userId = (_f = req.user) === null || _f === void 0 ? void 0 : _f.id;
    const { password } = (_g = req.body) !== null && _g !== void 0 ? _g : {};
    if (!userId || typeof password !== "string") {
        return res.status(400).json({ ok: false, msg: "Contraseña no válida" });
    }
    try {
        const usuario = yield usuario_1.default.findByPk(userId);
        if (!usuario) {
            return res.status(404).json({ ok: false, msg: "No existe el usuario" });
        }
        yield usuario.update({ password: yield bcrypt.hash(password, 10) });
        return res.json({ ok: true });
    }
    catch (error) {
        console.error("Error al actualizar contraseña:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.actualizarPassword = actualizarPassword;
const deleteUsuario = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const usuario = yield usuario_1.default.findByPk(id);
        if (!usuario) {
            return res.status(404).json({ ok: false, msg: "No existe el usuario" });
        }
        const deletedUser = {
            id: usuario.id,
            usuario: usuario.usuario,
            email: usuario.email,
        };
        yield usuario.destroy();
        return res.json(deletedUser);
    }
    catch (error) {
        console.error("Error al eliminar usuario:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.deleteUsuario = deleteUsuario;
//# sourceMappingURL=usuarios.js.map