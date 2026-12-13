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
exports.obtenerFavoritos = exports.actualizarFavorito = void 0;
const favoritos_1 = __importDefault(require("../models/favoritos"));
const fallecido_1 = __importDefault(require("../models/fallecido"));
const actualizarFavorito = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const userId = Number((_a = req.user) === null || _a === void 0 ? void 0 : _a.id);
    const fallecidoId = Number(req.params.fallecidoId);
    const favorito = (_b = req.body) === null || _b === void 0 ? void 0 : _b.favorito;
    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(401).json({ ok: false, msg: "Usuario no autenticado" });
    }
    if (!Number.isSafeInteger(fallecidoId) || fallecidoId <= 0) {
        return res.status(400).json({ ok: false, msg: "Identificador de fallecido no válido" });
    }
    if (typeof favorito !== "boolean") {
        return res.status(400).json({ ok: false, msg: "El estado favorito debe ser booleano" });
    }
    try {
        const fallecido = yield fallecido_1.default.findByPk(fallecidoId);
        if (!fallecido) {
            return res.status(404).json({ ok: false, msg: "Fallecido no encontrado" });
        }
        const favoritoExistente = yield favoritos_1.default.findOne({ where: { userId, fallecidoId } });
        if (favorito && !favoritoExistente) {
            yield favoritos_1.default.create({ userId, fallecidoId });
        }
        else if (!favorito && favoritoExistente) {
            yield favoritoExistente.destroy();
        }
        return res.json({
            ok: true,
            msg: favorito ? "Agregado a favoritos" : "Eliminado de favoritos",
            favorito,
        });
    }
    catch (error) {
        console.error("Error al actualizar favorito:", error);
        return res.status(500).json({ ok: false, msg: "Error en el servidor" });
    }
});
exports.actualizarFavorito = actualizarFavorito;
const obtenerFavoritos = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _c;
    const userId = (_c = req.user) === null || _c === void 0 ? void 0 : _c.id;
    if (!userId) {
        return res.status(401).json({ ok: false, msg: "No autenticado" });
    }
    try {
        const favoritos = yield favoritos_1.default.findAll({
            where: { userId },
            include: [{
                    model: fallecido_1.default,
                    as: "fallecido",
                }],
        });
        const fallecidosFavoritos = favoritos.flatMap((fav) => {
            if (!fav.fallecido)
                return [];
            return [Object.assign(Object.assign({}, fav.fallecido.toJSON()), { favorito: 1 })];
        });
        return res.json(fallecidosFavoritos);
    }
    catch (error) {
        console.error("Error al obtener favoritos:", error);
        return res.status(500).json({ ok: false, msg: "Error en el servidor" });
    }
});
exports.obtenerFavoritos = obtenerFavoritos;
//# sourceMappingURL=favoritos.js.map