"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const favoritos_1 = require("../controllers/favoritos");
const validarJWT_1 = require("../middlewares/validarJWT");
const validarCampos_1 = require("../middlewares/validarCampos");
const router = (0, express_1.Router)();
router.get("/", validarJWT_1.validarJWT, favoritos_1.obtenerFavoritos);
router.put("/:fallecidoId", [validarJWT_1.validarJWT, (0, express_validator_1.body)("favorito").isBoolean(), validarCampos_1.validarCampos], favoritos_1.actualizarFavorito);
exports.default = router;
//# sourceMappingURL=favoritos.js.map