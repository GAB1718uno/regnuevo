import { Request, Response } from 'express';
import Likes from '../models/likes';

export const crearLikes = async (req:Request, res:Response) => {
    const userId = req.user?.id;
    const { fallecidoId, like, valor } = req.body ?? {};
    if (!userId || !fallecidoId) {
        return res.status(400).json({ ok: false, msg: "Like no válido" });
    }

    try {
        const likes = await Likes.create({ usuarioId: userId, fallecidoId, like, valor });
        return res.status(201).json(likes);
    } catch (error) {
        console.error("Error al crear like:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}

export const obtenerLikeIndividual = async (req:Request, res:Response) => {

    const {fallecidoId} = req.params

   console.log(fallecidoId)

    const likes = await Likes.findAll( {where: {fallecidoId:fallecidoId}} );

    try {
    if (!fallecidoId){
       res.json(likes) 
}
return res.json(likes) 

} catch (error) {
    console.log(error)
    res.status(500).json({
        msg: `Hable con el Administrador`
    })
     }
 }

export const obtenerLikes = async (req:Request, res:Response) => {
    const { fallecidoId } = req.body;
    console.log(fallecidoId)

    const likes = await Likes.findAll( 
        /* {
            where: {fallecidoId : fallecidoId},
        } */
)
res.json(likes)

}

export const borrarLikes = async (req:Request, res:Response) => {
    const fallecidoId = req.params.fallecidoId;
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ ok: false, msg: "No autenticado" });
    if (req.params.usuarioId !== userId) {
        return res.status(403).json({ ok: false, msg: "No puedes borrar este like" });
    }

    try {
        const deletedCount = await Likes.destroy({ where: { usuarioId: userId, fallecidoId } });
        return res.json({ ok: true, deletedCount });
    } catch (error) {
        console.error("Error al borrar like:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}