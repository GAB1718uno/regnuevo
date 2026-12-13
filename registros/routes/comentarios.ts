import { Router } from 'express';
import { crearComentarios, obtenerComentarioIndividual, obtenerComentarios, deleteComentario, borrarTodosComentarios } from '../controllers/comentarios';
import { validarTitularDeFallecido } from "../middlewares/validarAdminOTitular";
import { validarJWT } from "../middlewares/validarJWT";

const router = Router();

/* router.get('/', obtenerLikes ) //[ validarJwt ],

router.get('/:id/fallecidos', obtenerFallecidosSepultura)
router.put('/:id', crearSepultura ) //[ validarJwt ],
router.delete('/:id', deleteSepultura ) //[ validarJwt ],
router.get('/:id', obtenerSepultura ) //[ validarJwt ],
 */

router.get('/', obtenerComentarios)

router.get('/:fallecidoId', obtenerComentarioIndividual)

router.post('/', validarJWT, crearComentarios)

router.delete('/:fallecidoId', validarJWT, validarTitularDeFallecido("param", "fallecidoId"), borrarTodosComentarios)

router.delete('/:id/usuario', validarJWT, deleteComentario)

export default router;