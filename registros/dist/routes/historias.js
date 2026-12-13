"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const historias_1 = require("../controllers/historias");
const validarAdminOTitular_1 = require("../middlewares/validarAdminOTitular");
const validarJWT_1 = require("../middlewares/validarJWT");
const router = (0, express_1.Router)();
router.post('/', validarJWT_1.validarJWT, (0, validarAdminOTitular_1.validarTitularDeFallecido)("body", "fallecidoId"), historias_1.crearHistoriaCloudinary);
router.get('/:fallecidoId', historias_1.getHistoriaPorFallecido);
exports.default = router;
//# sourceMappingURL=historias.js.map