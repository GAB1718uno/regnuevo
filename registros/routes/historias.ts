import { Router } from "express";
import { crearHistoriaCloudinary, getHistoriaPorFallecido } from "../controllers/historias";
import { validarAdmin } from "../middlewares/validarAdmin";
import { validarJWT } from "../middlewares/validarJWT";

const router = Router();

router.post('/', validarJWT, validarAdmin, crearHistoriaCloudinary)

router.get('/:fallecidoId', getHistoriaPorFallecido)

export default router