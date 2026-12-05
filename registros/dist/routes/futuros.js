"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const futuros_1 = require("../controllers/futuros");
const validarAdmin_1 = require("../middlewares/validarAdmin");
const validarJWT_1 = require("../middlewares/validarJWT");
const router = (0, express_1.Router)();
router.get("/", futuros_1.obtenerFuturos);
router.put("/:id", validarJWT_1.validarJWT, validarAdmin_1.validarAdmin, futuros_1.actualizarFuturos);
router.delete("/:id", validarJWT_1.validarJWT, validarAdmin_1.validarAdmin, futuros_1.borrarFuturos);
router.post("/", validarJWT_1.validarJWT, validarAdmin_1.validarAdmin, futuros_1.crearFuturos);
exports.default = router;
//# sourceMappingURL=futuros.js.map