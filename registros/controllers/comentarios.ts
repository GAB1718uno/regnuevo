import { Request, Response } from 'express';
import Comentario from '../models/comentario';

export const crearComentarios = async (req:Request, res:Response) => {
    const userId = req.user?.id;
    const { fallecidoId, comentario } = req.body ?? {};
    if (!userId || !fallecidoId || typeof comentario !== "string" || !comentario.trim()) {
        return res.status(400).json({ ok: false, msg: "Comentario no válido" });
    }

    try {
        const createdComment = await Comentario.create({
            usuarioId: userId,
            fallecidoId,
            comentario: comentario.trim(),
        });
        return res.status(201).json(createdComment);
    } catch (error) {
        console.error("Error al crear comentario:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}

export const obtenerComentarioIndividual = async (req:Request, res:Response) => {

    const {fallecidoId} = req.params

   console.log(fallecidoId)

    const comentarios = await Comentario.findAll( {where: {fallecidoId:fallecidoId}} );

    try {
       res.json(comentarios) 


} catch (error) {
    console.log(error)
    res.status(500).json({
        msg: `Hable con el Administrador`
    })
     }
 }

export const obtenerComentarios = async (req:Request, res:Response) => {
    const { fallecidoId } = req.body;
    console.log(fallecidoId)

    const comentarios = await Comentario.findAll( 
    
)
res.json(comentarios)

}

export const deleteComentario = async (req:Request, res:Response) => {
    const {id} = req.params
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ ok: false, msg: "No autenticado" });

    try {
        const comentario = await Comentario.findByPk(id);
        if (!comentario) {
            return res.status(404).json({ ok: false, msg: "Comentario no encontrado" });
        }
        if (comentario.usuarioId !== userId) {
            return res.status(403).json({ ok: false, msg: "No puedes borrar este comentario" });
        }

        await comentario.destroy();
        return res.json({ ok: true });
    } catch (error) {
        console.error("Error al borrar comentario:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}

export const borrarTodosComentarios = async (req:Request, res:Response) => {
    const fallecidoId = req.params.fallecidoId;

    try {
        const deletedCount = await Comentario.destroy({ where: { fallecidoId } });
        return res.json({ ok: true, deletedCount });
    } catch (error) {
        console.error("Error al borrar comentarios:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}