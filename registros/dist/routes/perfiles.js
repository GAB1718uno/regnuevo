"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const perfiles_1 = require("../controllers/perfiles");
const validarAdmin_1 = require("../middlewares/validarAdmin");
const validarJWT_1 = require("../middlewares/validarJWT");
const validarPerfilPropioOAdmin_1 = require("../middlewares/validarPerfilPropioOAdmin");
const router = (0, express_1.Router)();
router.get("/", validarJWT_1.validarJWT, validarAdmin_1.validarAdmin, perfiles_1.obtenerPerfiles);
router.post("/nuevo", validarJWT_1.validarJWT, perfiles_1.crearPerfilCloudinary);
router.get("/:id", validarJWT_1.validarJWT, validarPerfilPropioOAdmin_1.validarPerfilPropioOAdmin, perfiles_1.obtenerPerfilPorId);
router.put("/:id", validarJWT_1.validarJWT, validarPerfilPropioOAdmin_1.validarPerfilPropioOAdmin, perfiles_1.actualizarPerfilCloudinary);
exports.default = router;
//# sourceMappingURL=perfiles.js.map