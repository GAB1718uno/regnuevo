import { Router } from "express";
import { check } from "express-validator";
import { validarCampos } from "../middlewares/validarCampos";
import {
  deleteFallecido,
  getFallecido,
  getFallecidos,
  putFallecido,
  obtenerRelacionado,
  getFallecidosCriba,
  crearFallecidoCloudinary,
  actualizarFallecidoCloudinary,
  getFallecidosTodos,
  getFallecidosCribaNyA,
  putFallecidoFavorito,
  obtenerFallecidosPorSepultura,
} from "../controllers/fallecidos";
import { validarJWT } from "../middlewares/validarJWT";
import { validarAdmin } from "../middlewares/validarAdmin";
import {
  validarTitularDeFallecido,
  validarTitularEnActualizacionFoto,
  validarTitularEnCreacionFallecido,
} from "../middlewares/validarAdminOTitular";
import { tiposPermitidos } from "../helpers/tiposPermitidos";
import { validarArchivoExiste } from "../middlewares/validarArchivoExiste";

const router = Router();

router.get("/sepultura/relacionados/:calle/:numero", obtenerFallecidosPorSepultura);
router.get("/:pageSize/:page", getFallecidos);
router.get("/", getFallecidos);
router.get("/busqueda/:nombre/:apellidos", getFallecidosCribaNyA);
router.get("/busqueda/:tipo/:termino", getFallecidosCriba);

// Con limit y paginación
router.get("/:id/:sepult/:sepulturaId", obtenerRelacionado);

// Original sin limit ni paginación
router.get("/todos", getFallecidosTodos);

router.put("/:id/favorito", validarJWT, validarAdmin, putFallecidoFavorito);
router.put("/:id", validarJWT, validarTitularDeFallecido("param", "id"), putFallecido);
router.get("/:id", getFallecido);
router.put(
  "/:tipo/:id",
  [
    validarJWT,
    validarTitularEnActualizacionFoto,
    validarArchivoExiste,
    check("tipo").custom((t) =>
      tiposPermitidos(t, ["usuarios", "fallecidos", "Sepulturas", "sepulturas"])
    ),
    validarCampos,
  ],
  actualizarFallecidoCloudinary
);
router.post(
  "/",
  [
    validarJWT,
    validarTitularEnCreacionFallecido,
    check("name").custom((value, { req }) => {
      const hasName = typeof value === "string" && value.trim().length > 0;
      const hasApellidos =
        typeof req.body?.apellidos === "string" && req.body.apellidos.trim().length > 0;
      return hasName || hasApellidos;
    }).withMessage("Debe indicar al menos el nombre o los apellidos"),
    validarCampos,
  ],
  crearFallecidoCloudinary
);

router.delete("/:id", validarJWT, validarTitularDeFallecido("param", "id"), deleteFallecido);

export default router;
