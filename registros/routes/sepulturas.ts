import { Router } from "express";
import { check } from "express-validator";
import {
  asignarSepulturaMapa,
  asignarTitularSepultura,
  actualizarSepultura,
  actualizarUbicacionSepultura,
  crearSepulturaCloudinary,
  deleteSepultura,
  obtenerFallecidosSepultura,
  obtenerMisSepulturas,
  obtenerSepultura,
  obtenerSepulturas,
  obtenerSepulturaCribada,
} from "../controllers/sepulturas";
import { tiposPermitidos } from "../helpers/tiposPermitidos";
import { validarArchivoExiste } from "../middlewares/validarArchivoExiste";
import { validarCampos } from "../middlewares/validarCampos";
import { validarJWT } from "../middlewares/validarJWT";
import { validarAdmin } from "../middlewares/validarAdmin";
import { validarTitularDeSepultura } from "../middlewares/validarAdminOTitular";
import { crearCapturaSepultura } from "../controllers/capturas";

const router = Router();

router.get("/", obtenerSepulturas);
router.get("/mias", validarJWT, obtenerMisSepulturas);
router.get("/busqueda/:termino", obtenerSepulturaCribada);
router.get("/:id/fallecidos", obtenerFallecidosSepultura);
router.get("/:id", obtenerSepultura);
router.post(
  "/:id/capturas",
  validarJWT,
  validarTitularDeSepultura("id"),
  crearCapturaSepultura
);
router.put(
  "/:id",
  validarJWT,
  validarTitularDeSepultura("id"),
  actualizarSepultura
);
router.patch(
  "/:id/ubicacion",
  [
    validarJWT,
    validarAdmin,
    check("calle").isString().trim().isLength({ min: 1, max: 150 }),
    check("numero").isString().trim().isLength({ min: 1, max: 50 }),
    validarCampos,
  ],
  actualizarUbicacionSepultura
);
router.patch(
  "/:id/map-fid",
  [
    validarJWT,
    validarAdmin,
    check("mapFid").custom((value) =>
      value === null || (Number.isSafeInteger(Number(value)) && Number(value) > 0)
    ),
    validarCampos,
  ],
  asignarSepulturaMapa
);
router.patch(
  "/:id/titular",
  [
    validarJWT,
    validarAdmin,
    check("titularId").custom((value) =>
      value === null || (Number.isSafeInteger(Number(value)) && Number(value) > 0)
    ),
    validarCampos,
  ],
  asignarTitularSepultura
);
router.post(
  "/",
  [
    validarJWT,
    validarAdmin,
    validarArchivoExiste,
    check("tipo").custom((t) =>
      tiposPermitidos(t, ["usuarios", "fallecidos", "Sepulturas", "sepulturas"])
    ),
    validarCampos,
  ],
  crearSepulturaCloudinary
);

router.delete("/:id", validarJWT, validarAdmin, deleteSepultura);

export default router;
