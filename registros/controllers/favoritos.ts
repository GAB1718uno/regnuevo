import { Request, Response } from 'express';
import Favorito from "../models/favoritos";
import Fallecido from "../models/fallecido";

export const actualizarFavorito = async (req: Request, res: Response) => {
  const userId = Number(req.user?.id);
  const fallecidoId = Number(req.params.fallecidoId);
  const favorito = req.body?.favorito;

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(401).json({ ok: false, msg: "Usuario no autenticado" });
  }
  if (!Number.isSafeInteger(fallecidoId) || fallecidoId <= 0) {
    return res.status(400).json({ ok: false, msg: "Identificador de fallecido no válido" });
  }
  if (typeof favorito !== "boolean") {
    return res.status(400).json({ ok: false, msg: "El estado favorito debe ser booleano" });
  }

  try {
    const fallecido = await Fallecido.findByPk(fallecidoId);
    if (!fallecido) {
      return res.status(404).json({ ok: false, msg: "Fallecido no encontrado" });
    }

    const favoritoExistente = await Favorito.findOne({ where: { userId, fallecidoId } });

    if (favorito && !favoritoExistente) {
      await Favorito.create({ userId, fallecidoId });
    } else if (!favorito && favoritoExistente) {
      await favoritoExistente.destroy();
    }

    return res.json({
      ok: true,
      msg: favorito ? "Agregado a favoritos" : "Eliminado de favoritos",
      favorito,
    });
  } catch (error) {
    console.error("Error al actualizar favorito:", error);
    return res.status(500).json({ ok: false, msg: "Error en el servidor" });
  }
};

export const obtenerFavoritos = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ ok: false, msg: "No autenticado" });
  }

  try {
    const favoritos = await Favorito.findAll({
      where: { userId },
      include: [{
        model: Fallecido,
        as: "fallecido",
      }],
    });

    const fallecidosFavoritos = favoritos.flatMap((fav) => {
      if (!fav.fallecido) return [];
      return [{ ...fav.fallecido.toJSON(), favorito: 1 }];
    });
    return res.json(fallecidosFavoritos);
  } catch (error) {
    console.error("Error al obtener favoritos:", error);
    return res.status(500).json({ ok: false, msg: "Error en el servidor" });
  }
};