"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const historias_1 = require("../controllers/historias");
const validarAdmin_1 = require("../middlewares/validarAdmin");
const validarJWT_1 = require("../middlewares/validarJWT");
const router = (0, express_1.Router)();
router.post('/', validarJWT_1.validarJWT, validarAdmin_1.validarAdmin, historias_1.crearHistoriaCloudinary);
router.get('/:fallecidoId', historias_1.getHistoriaPorFallecido);
exports.default = router;
//# sourceMappingURL=historias.js.map