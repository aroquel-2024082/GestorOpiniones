import { Post } from './post.model.js';
import { Category } from '../categories/category.model.js';
import { User } from '../users/user.model.js';
import { Comment } from '../comment/comment.model.js';
import { uploadImage } from '../../helpers/cloudinary-service.js'; // Ajusta la ruta exacta a tu servicio

// 1. Crear una publicación
export const createPost = async (req, res) => {
    try {
        const { title, categoryId, content } = req.body;
        const userId = req.userId; 

        const category = await Category.findByPk(categoryId);
        if (!category) {
            return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
        }

        // Lógica de Imagen: Si viene archivo se sube, si no, se usa la default
        let imagePath = 'https://res.cloudinary.com/doo7xsedu/image/upload/auth_service/profiles/imagen-default.jpg';
        
        if (req.file) {
            imagePath = await uploadImage(req.file.path, req.file.originalname);
        }

        const post = await Post.create({
            Title: title,
            Content: content,
            Image: imagePath, 
            author_id: userId,
            category_id: categoryId
        });

        return res.status(201).json({
            success: true,
            message: 'Publicación creada correctamente',
            post
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Error al crear post', error: error.message });
    }
};

// 2. Editar una publicación
export const updatePost = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, categoryId } = req.body;
        const userId = req.userId;

        const post = await Post.findByPk(id);

        if (!post) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada' });
        }

        if (post.author_id !== userId) {
            return res.status(403).json({ 
                success: false, 
                message: 'Acceso denegado: No puedes editar publicaciones de otros' 
            });
        }

        if (categoryId) {
            const categoryExists = await Category.findByPk(categoryId);
            if (!categoryExists) {
                return res.status(404).json({ success: false, message: 'La categoría no existe' });
            }
            post.category_id = categoryId;
        }

        post.Title = title || post.Title;
        post.Content = content || post.Content;
        
        // Si el usuario sube una nueva imagen en la edición
        if (req.file) {
            post.Image = await uploadImage(req.file.path, req.file.originalname);
        }

        await post.save();

        return res.status(200).json({
            success: true,
            message: 'Publicación actualizada exitosamente',
            post
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Error al actualizar', error: error.message });
    }
};

// 3. Obtener todas las publicaciones
export const getPosts = async (req, res) => {
    try {
        const posts = await Post.findAll({
            include: [
                { model: Category, as: 'category', attributes: ['Name'] },
                { model: User, as: 'author', attributes: ['Username'] },
                { 
                    model: Comment,
                    attributes: ['id', 'Text', 'created_at'],
                    include: [
                        { model: User, as: 'author', attributes: ['Username'] }
                    ]
                }
            ]
        });
        return res.status(200).json({ success: true, posts });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Error al obtener posts', error: error.message });
    }
};

// 4. Eliminar una publicación
export const deletePost = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const post = await Post.findByPk(id);

        if (!post) {
            return res.status(404).json({ success: false, message: 'Publicación no encontrada' });
        }

        if (post.author_id !== userId) {
            return res.status(403).json({ 
                success: false, 
                message: 'Acceso denegado: No puedes eliminar una publicación ajena' 
            });
        }

        await post.destroy();

        return res.status(200).json({
            success: true,
            message: 'Publicación eliminada correctamente'
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Error al eliminar post', error: error.message });
    }
};