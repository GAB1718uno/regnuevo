"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const comentarios_1 = require("../controllers/comentarios");
const validarAdminOTitular_1 = require("../middlewares/validarAdminOTitular");
const validarJWT_1 = require("../middlewares/validarJWT");
const router = (0, express_1.Router)();
/* router.get('/', obtenerLikes ) //[ validarJwt ],

router.get('/:id/fallecidos', obtenerFallecidosSepultura)
router.put('/:id', crearSepultura ) //[ validarJwt ],
router.delete('/:id', deleteSepultura ) //[ validarJwt ],
router.get('/:id', obtenerSepultura ) //[ validarJwt ],
 */
router.get('/', comentarios_1.obtenerComentarios);
router.get('/:fallecidoId', comentarios_1.obtenerComentarioIndividual);
router.post('/', validarJWT_1.validarJWT, comentarios_1.crearComentarios);
router.delete('/:fallecidoId', validarJWT_1.validarJWT, (0, validarAdminOTitular_1.validarTitularDeFallecido)("param", "fallecidoId"), comentarios_1.borrarTodosComentarios);
router.delete('/:id/usuario', validarJWT_1.validarJWT, comentarios_1.deleteComentario);
exports.default = router;
//# sourceMappingURL=comentarios.js.map