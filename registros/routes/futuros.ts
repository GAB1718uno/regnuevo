import { Router } from "express";
import {
  actualizarFuturos,
  borrarFuturos,
  crearFuturos,
  obtenerFuturos,
} from "../controllers/futuros";
import { validarAdmin } from "../middlewares/validarAdmin";
import { validarJWT } from "../middlewares/validarJWT";

const router = Router();

router.get("/", obtenerFuturos);
router.put("/:id", validarJWT, validarAdmin, actualizarFuturos);
router.delete("/:id", validarJWT, validarAdmin, borrarFuturos);
router.post("/", validarJWT, validarAdmin, crearFuturos);

export default router;
