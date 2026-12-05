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
exports.validarEmail = void 0;
const usuario_1 = __importDefault(require("../models/usuario"));
const validarEmail = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const email = (_a = req.body) === null || _a === void 0 ? void 0 : _a.email;
        if (email === undefined && req.params.id) {
            return next();
        }
        if (typeof email !== "string") {
            return res.status(400).json({ ok: false, msg: "Email no válido" });
        }
        const existingUser = yield usuario_1.default.findOne({ where: { email } });
        if (existingUser && String(existingUser.id) !== req.params.id) {
            return res.status(400).json({ ok: false, msg: "El email no está disponible" });
        }
        return next();
    }
    catch (_b) {
        return res.status(500).json({ ok: false, msg: "No se pudo validar el email" });
    }
});
exports.validarEmail = validarEmail;
//# sourceMappingURL=validarEmail.js.map