"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const sepulturas_1 = require("../controllers/sepulturas");
const tiposPermitidos_1 = require("../helpers/tiposPermitidos");
const validarArchivoExiste_1 = require("../middlewares/validarArchivoExiste");
const validarCampos_1 = require("../middlewares/validarCampos");
const validarJWT_1 = require("../middlewares/validarJWT");
const validarAdmin_1 = require("../middlewares/validarAdmin");
const validarAdminOTitular_1 = require("../middlewares/validarAdminOTitular");
const capturas_1 = require("../controllers/capturas");
const router = (0, express_1.Router)();
router.get("/", sepulturas_1.obtenerSepulturas);
router.get("/mias", validarJWT_1.validarJWT, sepulturas_1.obtenerMisSepulturas);
router.get("/busqueda/:termino", sepulturas_1.obtenerSepulturaCribada);
router.get("/:id/fallecidos", sepulturas_1.obtenerFallecidosSepultura);
router.get("/:id", sepulturas_1.obtenerSepultura);
router.post("/:id/capturas", validarJWT_1.validarJWT, (0, validarAdminOTitular_1.validarTitularDeSepultura)("id"), capturas_1.crearCapturaSepultura);
router.put("/:id", validarJWT_1.validarJWT, (0, validarAdminOTitular_1.validarTitularDeSepultura)("id"), sepulturas_1.actualizarSepultura);
router.patch("/:id/ubicacion", [
    validarJWT_1.validarJWT,
    validarAdmin_1.validarAdmin,
    (0, express_validator_1.check)("calle").isString().trim().isLength({ min: 1, max: 150 }),
    (0, express_validator_1.check)("numero").isString().trim().isLength({ min: 1, max: 50 }),
    validarCampos_1.validarCampos,
], sepulturas_1.actualizarUbicacionSepultura);
router.patch("/:id/map-fid", [
    validarJWT_1.validarJWT,
    validarAdmin_1.validarAdmin,
    (0, express_validator_1.check)("mapFid").custom((value) => value === null || (Number.isSafeInteger(Number(value)) && Number(value) > 0)),
    validarCampos_1.validarCampos,
], sepulturas_1.asignarSepulturaMapa);
router.patch("/:id/titular", [
    validarJWT_1.validarJWT,
    validarAdmin_1.validarAdmin,
    (0, express_validator_1.check)("titularId").custom((value) => value === null || (Number.isSafeInteger(Number(value)) && Number(value) > 0)),
    validarCampos_1.validarCampos,
], sepulturas_1.asignarTitularSepultura);
router.post("/", [
    validarJWT_1.validarJWT,
    validarAdmin_1.validarAdmin,
    validarArchivoExiste_1.validarArchivoExiste,
    (0, express_validator_1.check)("tipo").custom((t) => (0, tiposPermitidos_1.tiposPermitidos)(t, ["usuarios", "fallecidos", "Sepulturas", "sepulturas"])),
    validarCampos_1.validarCampos,
], sepulturas_1.crearSepulturaCloudinary);
router.delete("/:id", validarJWT_1.validarJWT, validarAdmin_1.validarAdmin, sepulturas_1.deleteSepultura);
exports.default = router;
//# sourceMappingURL=sepulturas.js.map