import { Router } from "express";
import { body } from "express-validator";
import {
  obtenerFavoritos,
  actualizarFavorito,
} from "../controllers/favoritos";
import { validarJWT } from "../middlewares/validarJWT";
import { validarCampos } from "../middlewares/validarCampos";

const router = Router();

router.get("/", validarJWT, obtenerFavoritos);
router.put(
  "/:fallecidoId",
  [validarJWT, body("favorito").isBoolean(), validarCampos],
  actualizarFavorito
);

export default router;
