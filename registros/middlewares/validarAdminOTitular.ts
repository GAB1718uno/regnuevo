import { NextFunction, Request, Response } from "express";
import Usuario from "../models/usuario";
import Sepultura from "../models/sepultura";
import Fallecido from "../models/fallecido";
import { canManageSepultura, isAdminRole, isTitularRole } from "../helpers/roles";

async function loadAuthenticatedUser(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ ok: false, msg: "No autenticado" });
    return null;
  }

  const usuario = await Usuario.findByPk(userId, {
    attributes: ["id", "rol", "estado"],
  });
  if (!usuario || String(usuario.estado) === "0") {
    res.status(401).json({ ok: false, msg: "No autenticado" });
    return null;
  }

  if (req.user) {
    req.user.rol = usuario.rol ?? undefined;
  }
  return usuario;
}

export const validarTitularDeSepultura = (paramName = "id") => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const usuario = await loadAuthenticatedUser(req, res);
      if (!usuario) return;

      if (isAdminRole(usuario.rol)) {
        return next();
      }
      if (!isTitularRole(usuario.rol)) {
        return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
      }

      const sepulturaId = Number(req.params[paramName]);
      if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
        return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
      }

      const sepultura = await Sepultura.findByPk(sepulturaId, {
        attributes: ["id", "titularId"],
      });
      if (!sepultura) {
        return res.status(404).json({ ok: false, msg: "La sepultura seleccionada no existe" });
      }

      if (!canManageSepultura({ id: usuario.id!, rol: usuario.rol }, sepultura)) {
        return res.status(403).json({
          ok: false,
          msg: "Solo puedes administrar tu propia sepultura",
        });
      }

      return next();
    } catch (error) {
      console.error("Error al comprobar titularidad de sepultura:", error);
      return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
    }
  };
};

export const validarTitularDeFallecido = (
  source: "param" | "body" = "param",
  fieldName = "id"
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const usuario = await loadAuthenticatedUser(req, res);
      if (!usuario) return;

      if (isAdminRole(usuario.rol)) {
        return next();
      }
      if (!isTitularRole(usuario.rol)) {
        return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
      }

      const rawId = source === "param" ? req.params[fieldName] : req.body?.[fieldName];
      const fallecidoId = Number(rawId);
      if (!Number.isSafeInteger(fallecidoId) || fallecidoId <= 0) {
        return res.status(400).json({ ok: false, msg: "Identificador de fallecido no válido" });
      }

      const fallecido = await Fallecido.findByPk(fallecidoId, {
        attributes: ["id", "sepulturaId"],
      });
      if (!fallecido) {
        return res.status(404).json({ ok: false, msg: "Fallecido no encontrado" });
      }
      if (!fallecido.sepulturaId) {
        return res.status(403).json({
          ok: false,
          msg: "Este fallecido no está vinculado a tu sepultura",
        });
      }

      const sepultura = await Sepultura.findByPk(fallecido.sepulturaId, {
        attributes: ["id", "titularId"],
      });
      if (!canManageSepultura({ id: usuario.id!, rol: usuario.rol }, sepultura)) {
        return res.status(403).json({
          ok: false,
          msg: "Solo puedes administrar fallecidos de tu propia sepultura",
        });
      }

      return next();
    } catch (error) {
      console.error("Error al comprobar titularidad de fallecido:", error);
      return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
    }
  };
};

export const validarTitularEnCreacionFallecido = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const usuario = await loadAuthenticatedUser(req, res);
    if (!usuario) return;

    if (isAdminRole(usuario.rol)) {
      return next();
    }
    if (!isTitularRole(usuario.rol)) {
      return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
    }

    const sepulturaId = Number(req.body?.sepulturaId);
    if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
      return res.status(400).json({
        ok: false,
        msg: "Debes indicar la sepultura de la que eres titular",
      });
    }

    const sepultura = await Sepultura.findByPk(sepulturaId, {
      attributes: ["id", "titularId"],
    });
    if (!sepultura) {
      return res.status(404).json({ ok: false, msg: "La sepultura indicada no existe" });
    }

    if (!canManageSepultura({ id: usuario.id!, rol: usuario.rol }, sepultura)) {
      return res.status(403).json({
        ok: false,
        msg: "Solo puedes añadir fallecidos en tu propia sepultura",
      });
    }

    return next();
  } catch (error) {
    console.error("Error al validar creación de fallecido por titular:", error);
    return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
  }
};

export const validarTitularEnActualizacionFoto = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const tipo = String(req.params.tipo || "").toLowerCase();
  if (tipo === "fallecidos") {
    return validarTitularDeFallecido("param", "id")(req, res, next);
  }
  if (tipo === "sepulturas") {
    return validarTitularDeSepultura("id")(req, res, next);
  }

  const usuario = await loadAuthenticatedUser(req, res);
  if (!usuario) return;
  if (!isAdminRole(usuario.rol)) {
    return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
  }
  return next();
};
