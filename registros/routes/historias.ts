import { Router } from "express";
import { crearHistoriaCloudinary, getHistoriaPorFallecido } from "../controllers/historias";
import { validarTitularDeFallecido } from "../middlewares/validarAdminOTitular";
import { validarJWT } from "../middlewares/validarJWT";

const router = Router();

router.post('/', validarJWT, validarTitularDeFallecido("body", "fallecidoId"), crearHistoriaCloudinary)

router.get('/:fallecidoId', getHistoriaPorFallecido)

export default router