import { Router } from "express";
import {
  actualizarPerfilCloudinary,
  crearPerfilCloudinary,
  obtenerPerfiles,
  obtenerPerfilPorId,
} from "../controllers/perfiles";
import { validarAdmin } from "../middlewares/validarAdmin";
import { validarJWT } from "../middlewares/validarJWT";
import { validarPerfilPropioOAdmin } from "../middlewares/validarPerfilPropioOAdmin";

const router = Router();

router.get("/", validarJWT, validarAdmin, obtenerPerfiles);
router.post("/nuevo", validarJWT, crearPerfilCloudinary);
router.get("/:id", validarJWT, validarPerfilPropioOAdmin, obtenerPerfilPorId);
router.put("/:id", validarJWT, validarPerfilPropioOAdmin, actualizarPerfilCloudinary);

export default router;

