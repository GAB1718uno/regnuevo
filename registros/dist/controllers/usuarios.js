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
exports.deleteUsuario = exports.actualizarPassword = exports.actualizarAvatar = exports.actualizarUsuario = exports.cerrarSesion = exports.crearUsuario = exports.obtenerUsuario = exports.obtenerUsuarios = exports.revalidarToken = exports.comprobarLogin = void 0;
const usuario_1 = __importDefault(require("../models/usuario"));
const perfiles_1 = __importDefault(require("../models/perfiles"));
const connection_1 = __importDefault(require("../db/connection"));
const bcrypt = __importStar(require("bcrypt"));
const jwt_1 = __importDefault(require("../helpers/jwt"));
const sessionCookie_1 = require("../helpers/sessionCookie");
const roles_1 = require("../helpers/roles");
const validarExtensionCorte_1 = require("../helpers/validarExtensionCorte");
const cloudinary_1 = require("cloudinary");
function configureCloudinary() {
    var _a, _b, _c, _d, _e;
    const cloudName = (_a = process.env.CLOUD_NAME) === null || _a === void 0 ? void 0 : _a.trim();
    const apiKey = ((_b = process.env.CLOUD_KEY) === null || _b === void 0 ? void 0 : _b.trim()) || ((_c = process.env.API_KEY) === null || _c === void 0 ? void 0 : _c.trim());
    const apiSecret = ((_d = process.env.CLOUD_SECRET) === null || _d === void 0 ? void 0 : _d.trim()) || ((_e = process.env.API_SECRET) === null || _e === void 0 ? void 0 : _e.trim());
    if (!cloudName || !apiKey || !apiSecret)
        return false;
    cloudinary_1.v2.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
    return true;
}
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
        (0, sessionCookie_1.setSessionCookie)(res, token);
        return res.status(200).json({
            ok: true,
            uid: usuario.id,
            name: usuario.usuario,
            email: usuario.email,
            avatar: usuario.avatar,
            rol: usuario.rol,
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
        (0, sessionCookie_1.setSessionCookie)(res, token);
        return res.status(200).json({
            ok: true,
            uid: usuario.id,
            name: usuario.usuario,
            email: usuario.email,
            avatar: usuario.avatar,
            rol: usuario.rol,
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
    var _c, _d;
    const body = (_c = req.body) !== null && _c !== void 0 ? _c : {};
    const { usuario: nombreUsuario, email, password } = body;
    if (typeof nombreUsuario !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string") {
        return res.status(400).json({ ok: false, msg: "Datos de registro no válidos" });
    }
    const requestedRole = typeof body.rol === "string" ? body.rol.trim() : "";
    const isAdminRequest = (0, roles_1.isAdminRole)(requestedRole);
    const assignedRole = isAdminRequest
        ? "usuarioAdministrador"
        : (0, roles_1.isTitularRole)(requestedRole)
            ? roles_1.ROLE_TITULAR
            : roles_1.ROLE_USUARIO;
    const assignedEstado = isAdminRequest ? "0" : "1";
    let avatarUrl = typeof body.avatar === "string" && /^https:\/\//i.test(body.avatar.trim())
        ? body.avatar.trim()
        : null;
    const rawFile = (_d = req.files) === null || _d === void 0 ? void 0 : _d.file;
    const file = Array.isArray(rawFile) ? rawFile[0] : rawFile;
    if (file) {
        if (!(0, validarExtensionCorte_1.validarExtensionCorte)(file)) {
            return res.status(400).json({ ok: false, msg: "La extensión de la imagen no es válida" });
        }
        if (!configureCloudinary()) {
            return res.status(503).json({ ok: false, msg: "El almacenamiento de imágenes no está configurado" });
        }
        const { secure_url } = yield cloudinary_1.v2.uploader.upload(file.tempFilePath, {
            folder: "cementerio/usuarios",
        });
        avatarUrl = secure_url;
    }
    const birthDateRaw = typeof body.nacimiento === "string" ? body.nacimiento.trim() : "";
    const parsedBirthDate = birthDateRaw ? new Date(birthDateRaw) : null;
    const nacimiento = parsedBirthDate && !Number.isNaN(parsedBirthDate.getTime()) ? parsedBirthDate : null;
    try {
        const hashedPassword = yield bcrypt.hash(password, 10);
        const created = yield connection_1.default.transaction((transaction) => __awaiter(void 0, void 0, void 0, function* () {
            const usuario = yield usuario_1.default.create({
                usuario: nombreUsuario.trim(),
                email: email.trim().toLowerCase(),
                password: hashedPassword,
                rol: assignedRole,
                estado: assignedEstado,
                avatar: avatarUrl,
            }, { transaction });
            yield perfiles_1.default.create({
                usuarioId: usuario.id,
                nombreUsuario: usuario.usuario,
                rol: assignedRole,
                estado: assignedEstado,
                avatar: avatarUrl,
                nombre: typeof body.nombre === "string" ? body.nombre.trim() || null : null,
                apellidos: typeof body.apellidos === "string" ? body.apellidos.trim() || null : null,
                identidad: typeof body.identidad === "string" ? body.identidad.trim() || null : null,
                nacimiento,
                direccion: typeof body.direccion === "string" ? body.direccion.trim() || null : null,
                genero: typeof body.genero === "string" ? body.genero.trim() || null : null,
            }, { transaction });
            return usuario;
        }));
        if (assignedEstado === "1") {
            const token = yield (0, jwt_1.default)(created.id, created.usuario, created.email, created.avatar || "");
            (0, sessionCookie_1.setSessionCookie)(res, token);
        }
        return res.status(201).json({
            ok: true,
            pendingApproval: isAdminRequest,
            msg: isAdminRequest
                ? "Solicitud de cuenta de administrador registrada. Queda pendiente de activación por un administrador."
                : "Usuario creado con éxito",
            uid: created.id,
            name: created.usuario,
            email: created.email,
            avatar: created.avatar,
            rol: created.rol,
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
const cerrarSesion = (_req, res) => {
    (0, sessionCookie_1.clearSessionCookie)(res);
    return res.status(200).json({ ok: true });
};
exports.cerrarSesion = cerrarSesion;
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
    var _e, _f;
    const userId = (_e = req.user) === null || _e === void 0 ? void 0 : _e.id;
    const { avatar } = (_f = req.body) !== null && _f !== void 0 ? _f : {};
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
    var _g, _h;
    const userId = (_g = req.user) === null || _g === void 0 ? void 0 : _g.id;
    const { password } = (_h = req.body) !== null && _h !== void 0 ? _h : {};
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