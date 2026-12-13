"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const usuarios_1 = require("../controllers/usuarios");
const validarCampos_1 = require("../middlewares/validarCampos");
const validarEmail_1 = require("../middlewares/validarEmail");
const validarAdmin_1 = require("../middlewares/validarAdmin");
const validarJWT_1 = require("../middlewares/validarJWT");
const roles_1 = require("../helpers/roles");
const router = (0, express_1.Router)();
router.post("/", [(0, express_validator_1.check)("email").isEmail().normalizeEmail(), (0, express_validator_1.check)("password").isString(), validarCampos_1.validarCampos], usuarios_1.comprobarLogin);
router.post("/nuevo", [
    (0, express_validator_1.check)("usuario", "El nombre de usuario es obligatorio").trim().isLength({ min: 1, max: 100 }),
    (0, express_validator_1.check)("email", "El correo electrónico no es válido").isEmail().normalizeEmail(),
    (0, express_validator_1.check)("password", "La contraseña debe tener al menos 8 caracteres, mayúscula, minúscula, número y símbolo").isStrongPassword(),
    (0, express_validator_1.check)("rol").optional().isIn([...roles_1.VALID_ROLES]),
    (0, express_validator_1.check)("nombre").optional({ checkFalsy: true }).trim().isLength({ max: 100 }),
    (0, express_validator_1.check)("apellidos").optional({ checkFalsy: true }).trim().isLength({ max: 150 }),
    (0, express_validator_1.check)("identidad").optional({ checkFalsy: true }).trim().isLength({ max: 50 }),
    (0, express_validator_1.check)("direccion").optional({ checkFalsy: true }).trim().isLength({ max: 200 }),
    (0, express_validator_1.check)("genero").optional({ checkFalsy: true }).trim().isLength({ max: 50 }),
    validarCampos_1.validarCampos,
    validarEmail_1.validarEmail,
], usuarios_1.crearUsuario);
router.get("/renuevo", validarJWT_1.validarJWT, usuarios_1.revalidarToken);
router.post("/logout", usuarios_1.cerrarSesion);
router.get("/", validarJWT_1.validarJWT, validarAdmin_1.validarAdmin, usuarios_1.obtenerUsuarios);
router.get("/:id", validarJWT_1.validarJWT, validarAdmin_1.validarAdmin, usuarios_1.obtenerUsuario);
router.put("/password", [validarJWT_1.validarJWT, (0, express_validator_1.check)("password").isStrongPassword(), validarCampos_1.validarCampos], usuarios_1.actualizarPassword);
router.put("/avatar", [
    validarJWT_1.validarJWT,
    (0, express_validator_1.check)("avatar").isURL({ protocols: ["https"], require_protocol: true }),
    validarCampos_1.validarCampos,
], usuarios_1.actualizarAvatar);
router.put("/:id", [
    validarJWT_1.validarJWT,
    validarAdmin_1.validarAdmin,
    (0, express_validator_1.check)("usuario").optional().trim().isLength({ min: 1, max: 100 }),
    (0, express_validator_1.check)("email").optional().isEmail().normalizeEmail(),
    (0, express_validator_1.check)("password").optional({ checkFalsy: true }).isStrongPassword(),
    (0, express_validator_1.check)("rol").optional().isIn([...roles_1.VALID_ROLES]),
    (0, express_validator_1.check)("estado").optional().custom((value) => [0, 1, "0", "1"].includes(value)),
    validarCampos_1.validarCampos,
    validarEmail_1.validarEmail,
], usuarios_1.actualizarUsuario);
router.delete("/:id", validarJWT_1.validarJWT, validarAdmin_1.validarAdmin, usuarios_1.deleteUsuario);
exports.default = router;
//# sourceMappingURL=usuarios.js.map