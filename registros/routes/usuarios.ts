import { Router } from "express";
import { check } from "express-validator";
import {
  actualizarAvatar,
  actualizarPassword,
  actualizarUsuario,
  cerrarSesion,
  comprobarLogin,
  crearUsuario,
  deleteUsuario,
  obtenerUsuario,
  obtenerUsuarios,
  revalidarToken,
} from "../controllers/usuarios";
import { validarCampos } from "../middlewares/validarCampos";
import { validarEmail } from "../middlewares/validarEmail";
import { validarAdmin } from "../middlewares/validarAdmin";
import { validarJWT } from "../middlewares/validarJWT";
import { VALID_ROLES } from "../helpers/roles";

const router = Router();

router.post(
  "/",
  [check("email").isEmail().normalizeEmail(), check("password").isString(), validarCampos],
  comprobarLogin
);
router.post(
  "/nuevo",
  [
    check("usuario", "El nombre de usuario es obligatorio").trim().isLength({ min: 1, max: 100 }),
    check("email", "El correo electrónico no es válido").isEmail().normalizeEmail(),
    check(
      "password",
      "La contraseña debe tener al menos 8 caracteres, mayúscula, minúscula, número y símbolo"
    ).isStrongPassword(),
    check("rol").optional().isIn([...VALID_ROLES]),
    check("nombre").optional({ checkFalsy: true }).trim().isLength({ max: 100 }),
    check("apellidos").optional({ checkFalsy: true }).trim().isLength({ max: 150 }),
    check("identidad").optional({ checkFalsy: true }).trim().isLength({ max: 50 }),
    check("direccion").optional({ checkFalsy: true }).trim().isLength({ max: 200 }),
    check("genero").optional({ checkFalsy: true }).trim().isLength({ max: 50 }),
    validarCampos,
    validarEmail,
  ],
  crearUsuario
);

router.get("/renuevo", validarJWT, revalidarToken);
router.post("/logout", cerrarSesion);
router.get("/", validarJWT, validarAdmin, obtenerUsuarios);
router.get("/:id", validarJWT, validarAdmin, obtenerUsuario);
router.put(
  "/password",
  [validarJWT, check("password").isStrongPassword(), validarCampos],
  actualizarPassword
);
router.put(
  "/avatar",
  [
    validarJWT,
    check("avatar").isURL({ protocols: ["https"], require_protocol: true }),
    validarCampos,
  ],
  actualizarAvatar
);
router.put(
  "/:id",
  [
    validarJWT,
    validarAdmin,
    check("usuario").optional().trim().isLength({ min: 1, max: 100 }),
    check("email").optional().isEmail().normalizeEmail(),
    check("password").optional({ checkFalsy: true }).isStrongPassword(),
    check("rol").optional().isIn([...VALID_ROLES]),
    check("estado").optional().custom((value) => [0, 1, "0", "1"].includes(value)),
    validarCampos,
    validarEmail,
  ],
  actualizarUsuario
);
router.delete("/:id", validarJWT, validarAdmin, deleteUsuario);

export default router;

