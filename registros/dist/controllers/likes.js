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
exports.borrarLikes = exports.obtenerLikes = exports.obtenerLikeIndividual = exports.crearLikes = void 0;
const likes_1 = __importDefault(require("../models/likes"));
const crearLikes = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    const { fallecidoId, like, valor } = (_b = req.body) !== null && _b !== void 0 ? _b : {};
    if (!userId || !fallecidoId) {
        return res.status(400).json({ ok: false, msg: "Like no válido" });
    }
    try {
        const likes = yield likes_1.default.create({ usuarioId: userId, fallecidoId, like, valor });
        return res.status(201).json(likes);
    }
    catch (error) {
        console.error("Error al crear like:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.crearLikes = crearLikes;
const obtenerLikeIndividual = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { fallecidoId } = req.params;
    console.log(fallecidoId);
    const likes = yield likes_1.default.findAll({ where: { fallecidoId: fallecidoId } });
    try {
        if (!fallecidoId) {
            res.json(likes);
        }
        return res.json(likes);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            msg: `Hable con el Administrador`
        });
    }
});
exports.obtenerLikeIndividual = obtenerLikeIndividual;
const obtenerLikes = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { fallecidoId } = req.body;
    console.log(fallecidoId);
    const likes = yield likes_1.default.findAll(
    /* {
        where: {fallecidoId : fallecidoId},
    } */
    );
    res.json(likes);
});
exports.obtenerLikes = obtenerLikes;
const borrarLikes = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _c;
    const fallecidoId = req.params.fallecidoId;
    const userId = (_c = req.user) === null || _c === void 0 ? void 0 : _c.id;
    if (!userId)
        return res.status(401).json({ ok: false, msg: "No autenticado" });
    if (req.params.usuarioId !== userId) {
        return res.status(403).json({ ok: false, msg: "No puedes borrar este like" });
    }
    try {
        const deletedCount = yield likes_1.default.destroy({ where: { usuarioId: userId, fallecidoId } });
        return res.json({ ok: true, deletedCount });
    }
    catch (error) {
        console.error("Error al borrar like:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.borrarLikes = borrarLikes;
//# sourceMappingURL=likes.js.map