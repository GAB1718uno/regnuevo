"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const validarCampos_1 = require("../middlewares/validarCampos");
const fallecidos_1 = require("../controllers/fallecidos");
const validarJWT_1 = require("../middlewares/validarJWT");
const validarAdmin_1 = require("../middlewares/validarAdmin");
const validarAdminOTitular_1 = require("../middlewares/validarAdminOTitular");
const tiposPermitidos_1 = require("../helpers/tiposPermitidos");
const validarArchivoExiste_1 = require("../middlewares/validarArchivoExiste");
const router = (0, express_1.Router)();
router.get("/sepultura/relacionados/:calle/:numero", fallecidos_1.obtenerFallecidosPorSepultura);
router.get("/:pageSize/:page", fallecidos_1.getFallecidos);
router.get("/", fallecidos_1.getFallecidos);
router.get("/busqueda/:nombre/:apellidos", fallecidos_1.getFallecidosCribaNyA);
router.get("/busqueda/:tipo/:termino", fallecidos_1.getFallecidosCriba);
// Con limit y paginación
router.get("/:id/:sepult/:sepulturaId", fallecidos_1.obtenerRelacionado);
// Original sin limit ni paginación
router.get("/todos", fallecidos_1.getFallecidosTodos);
router.put("/:id/favorito", validarJWT_1.validarJWT, validarAdmin_1.validarAdmin, fallecidos_1.putFallecidoFavorito);
router.put("/:id", validarJWT_1.validarJWT, (0, validarAdminOTitular_1.validarTitularDeFallecido)("param", "id"), fallecidos_1.putFallecido);
router.get("/:id", fallecidos_1.getFallecido);
router.put("/:tipo/:id", [
    validarJWT_1.validarJWT,
    validarAdminOTitular_1.validarTitularEnActualizacionFoto,
    validarArchivoExiste_1.validarArchivoExiste,
    (0, express_validator_1.check)("tipo").custom((t) => (0, tiposPermitidos_1.tiposPermitidos)(t, ["usuarios", "fallecidos", "Sepulturas", "sepulturas"])),
    validarCampos_1.validarCampos,
], fallecidos_1.actualizarFallecidoCloudinary);
router.post("/", [
    validarJWT_1.validarJWT,
    validarAdminOTitular_1.validarTitularEnCreacionFallecido,
    (0, express_validator_1.check)("name").custom((value, { req }) => {
        var _a;
        const hasName = typeof value === "string" && value.trim().length > 0;
        const hasApellidos = typeof ((_a = req.body) === null || _a === void 0 ? void 0 : _a.apellidos) === "string" && req.body.apellidos.trim().length > 0;
        return hasName || hasApellidos;
    }).withMessage("Debe indicar al menos el nombre o los apellidos"),
    validarCampos_1.validarCampos,
], fallecidos_1.crearFallecidoCloudinary);
router.delete("/:id", validarJWT_1.validarJWT, (0, validarAdminOTitular_1.validarTitularDeFallecido)("param", "id"), fallecidos_1.deleteFallecido);
exports.default = router;
//# sourceMappingURL=fallecidos.js.map