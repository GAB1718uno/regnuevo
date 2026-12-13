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
exports.crearPerfilCloudinary = exports.actualizarPerfilCloudinary = exports.obtenerPerfilPorId = exports.obtenerPerfiles = void 0;
const cloudinary_1 = require("cloudinary");
const validarExtensionCorte_1 = require("../helpers/validarExtensionCorte");
const perfiles_1 = __importDefault(require("../models/perfiles"));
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
const profileDataFrom = (body) => {
    const data = {};
    for (const field of ["nombreUsuario", "nombre", "apellidos", "identidad", "direccion", "genero"]) {
        if (typeof body[field] === "string") {
            data[field] = body[field].trim();
        }
    }
    if (typeof body.nacimiento === "string") {
        const date = new Date(body.nacimiento);
        if (!Number.isNaN(date.getTime()))
            data.nacimiento = date;
    }
    return data;
};
const obtenerPerfiles = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const perfiles = yield perfiles_1.default.findAll();
    res.json(perfiles);
});
exports.obtenerPerfiles = obtenerPerfiles;
const obtenerPerfilPorId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const perfil = yield perfiles_1.default.findByPk(id);
    try {
        if (perfil) {
            res.json(perfil);
            /* res.status(200).json({
                ok:true,
                usuario
                }) */
        }
        else {
            res.status(404).json({
                msg: `No existe perfil para el usuario con este ID`
            });
        }
    }
    catch (error) {
        res.status(500).json({
            msg: `Hable con administrador`
        });
    }
});
exports.obtenerPerfilPorId = obtenerPerfilPorId;
const actualizarPerfilCloudinary = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const perfilUsuario = yield perfiles_1.default.findByPk(req.params.id);
        if (!perfilUsuario) {
            return res.status(404).json({ ok: false, msg: "No existe perfil del usuario" });
        }
        const profileData = profileDataFrom((_a = req.body) !== null && _a !== void 0 ? _a : {});
        const file = (_b = req.files) === null || _b === void 0 ? void 0 : _b.file;
        if (file) {
            if (!(0, validarExtensionCorte_1.validarExtensionCorte)(file)) {
                return res.status(400).json({ ok: false, msg: "La imagen no es válida" });
            }
            if (!configureCloudinary()) {
                return res.status(503).json({ ok: false, msg: "El almacenamiento de imágenes no está configurado" });
            }
            const { secure_url } = yield cloudinary_1.v2.uploader.upload(file.tempFilePath);
            profileData.avatar = secure_url;
        }
        yield perfilUsuario.update(profileData);
        return res.json({
            ok: true,
            uid: perfilUsuario.id,
            usuario: perfilUsuario.nombreUsuario,
            nombre: perfilUsuario.nombre,
            avatar: perfilUsuario.avatar,
        });
    }
    catch (error) {
        console.error("Error al actualizar perfil:", error);
        return res.status(500).json({ ok: false, msg: "No se pudo actualizar el perfil" });
    }
});
exports.actualizarPerfilCloudinary = actualizarPerfilCloudinary;
const crearPerfilCloudinary = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _c, _d, _e;
    const userId = (_c = req.user) === null || _c === void 0 ? void 0 : _c.id;
    if (!userId) {
        return res.status(401).json({ ok: false, msg: "No autenticado" });
    }
    try {
        const existingProfile = yield perfiles_1.default.findOne({ where: { usuarioId: userId } });
        if (existingProfile) {
            return res.status(409).json({ ok: false, msg: "El perfil ya existe" });
        }
        const profileData = profileDataFrom((_d = req.body) !== null && _d !== void 0 ? _d : {});
        const file = (_e = req.files) === null || _e === void 0 ? void 0 : _e.file;
        if (file) {
            if (!(0, validarExtensionCorte_1.validarExtensionCorte)(file)) {
                return res.status(400).json({ ok: false, msg: "La imagen no es válida" });
            }
            if (!configureCloudinary()) {
                return res.status(503).json({ ok: false, msg: "El almacenamiento de imágenes no está configurado" });
            }
            const { secure_url } = yield cloudinary_1.v2.uploader.upload(file.tempFilePath);
            profileData.avatar = secure_url;
        }
        profileData.usuarioId = userId;
        const perfil = yield perfiles_1.default.create(profileData);
        return res.status(201).json({ ok: true, perfil });
    }
    catch (error) {
        console.error("Error al crear perfil:", error);
        return res.status(500).json({ ok: false, msg: "No se pudo crear el perfil" });
    }
});
exports.crearPerfilCloudinary = crearPerfilCloudinary;
//# sourceMappingURL=perfiles.js.map