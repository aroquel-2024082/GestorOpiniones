import { Comment } from './comment.model.js';
import { Post } from '../post/post.model.js';
import { asyncHandler } from '../../middlewares/server-genericError-handler.js';

// 1. Agregar Comentario (Cualquier usuario logueado)
export const addComment = asyncHandler(async (req, res) => {
    const { text, postId } = req.body;
    const userId = req.userId; // Extraído del validateJWT

    // Verificar si el post existe antes de comentar
    const postExists = await Post.findByPk(postId);
    if (!postExists) {
        return res.status(404).json({ success: false, message: 'La publicación no existe' });
    }

    const comment = await Comment.create({
        Text: text,
        author_id: userId,
        post_id: postId
    });

    return res.status(201).json({
        success: true,
        message: 'Comentario agregado correctamente',
        comment
    });
});

// 2. Editar Comentario (SÓLO EL DUEÑO)
export const updateComment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { text } = req.body;
    const userId = req.userId;

    const comment = await Comment.findByPk(id);

    if (!comment) {
        return res.status(404).json({ success: false, message: 'Comentario no encontrado' });
    }

    // Regla: SÓLO podrá editar sus propios comentarios
    if (comment.author_id !== userId) {
        return res.status(403).json({
            success: false,
            message: 'Acceso denegado: No puedes editar un comentario que no es tuyo'
        });
    }

    comment.Text = text;
    await comment.save();

    return res.status(200).json({
        success: true,
        message: 'Comentario actualizado correctamente',
        comment
    });
});

// 3. Eliminar Comentario (SÓLO EL DUEÑO)
export const deleteComment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.userId;

    const comment = await Comment.findByPk(id);

    if (!comment) {
        return res.status(404).json({ success: false, message: 'Comentario no encontrado' });
    }

    // Regla: Permitir eliminar sus propios comentarios, NO los de otros
    if (comment.author_id !== userId) {
        return res.status(403).json({
            success: false,
            message: 'Acceso denegado: No puedes eliminar un comentario que no es tuyo'
        });
    }

    await comment.destroy();

    return res.status(200).json({
        success: true,
        message: 'Comentario eliminado correctamente'
    });
});