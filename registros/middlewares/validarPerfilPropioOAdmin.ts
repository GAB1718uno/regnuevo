import { NextFunction, Request, Response } from "express";
import Perfil from "../models/perfiles";
import { validarAdmin } from "./validarAdmin";

export const validarPerfilPropioOAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ ok: false, msg: "No autenticado" });
  }

  try {
    const perfil = await Perfil.findByPk(req.params.id, {
      attributes: ["id", "usuarioId"],
    });
    if (!perfil) {
      return res.status(404).json({ ok: false, msg: "Perfil no encontrado" });
    }
    if (perfil.usuarioId === userId) {
      return next();
    }

    return validarAdmin(req, res, next);
  } catch {
    return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
  }
};
