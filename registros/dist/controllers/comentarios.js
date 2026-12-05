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
exports.borrarTodosComentarios = exports.deleteComentario = exports.obtenerComentarios = exports.obtenerComentarioIndividual = exports.crearComentarios = void 0;
const comentario_1 = __importDefault(require("../models/comentario"));
const crearComentarios = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    const { fallecidoId, comentario } = (_b = req.body) !== null && _b !== void 0 ? _b : {};
    if (!userId || !fallecidoId || typeof comentario !== "string" || !comentario.trim()) {
        return res.status(400).json({ ok: false, msg: "Comentario no válido" });
    }
    try {
        const createdComment = yield comentario_1.default.create({
            usuarioId: userId,
            fallecidoId,
            comentario: comentario.trim(),
        });
        return res.status(201).json(createdComment);
    }
    catch (error) {
        console.error("Error al crear comentario:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.crearComentarios = crearComentarios;
const obtenerComentarioIndividual = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { fallecidoId } = req.params;
    console.log(fallecidoId);
    const comentarios = yield comentario_1.default.findAll({ where: { fallecidoId: fallecidoId } });
    try {
        res.json(comentarios);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            msg: `Hable con el Administrador`
        });
    }
});
exports.obtenerComentarioIndividual = obtenerComentarioIndividual;
const obtenerComentarios = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { fallecidoId } = req.body;
    console.log(fallecidoId);
    const comentarios = yield comentario_1.default.findAll();
    res.json(comentarios);
});
exports.obtenerComentarios = obtenerComentarios;
const deleteComentario = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _c;
    const { id } = req.params;
    const userId = (_c = req.user) === null || _c === void 0 ? void 0 : _c.id;
    if (!userId)
        return res.status(401).json({ ok: false, msg: "No autenticado" });
    try {
        const comentario = yield comentario_1.default.findByPk(id);
        if (!comentario) {
            return res.status(404).json({ ok: false, msg: "Comentario no encontrado" });
        }
        if (comentario.usuarioId !== userId) {
            return res.status(403).json({ ok: false, msg: "No puedes borrar este comentario" });
        }
        yield comentario.destroy();
        return res.json({ ok: true });
    }
    catch (error) {
        console.error("Error al borrar comentario:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.deleteComentario = deleteComentario;
const borrarTodosComentarios = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const fallecidoId = req.params.fallecidoId;
    try {
        const deletedCount = yield comentario_1.default.destroy({ where: { fallecidoId } });
        return res.json({ ok: true, deletedCount });
    }
    catch (error) {
        console.error("Error al borrar comentarios:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
});
exports.borrarTodosComentarios = borrarTodosComentarios;
//# sourceMappingURL=comentarios.js.map