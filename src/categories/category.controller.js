import { Category } from './category.model.js';
import { Post } from '../post/post.model.js'; // 1. IMPORTANTE: Agregar este import
import { asyncHandler } from '../../middlewares/server-genericError-handler.js';

// 1. Crear Categoría (Solo ADMIN)
export const createCategory = asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    const category = await Category.create({ 
        Name: name.toUpperCase(), 
        Description: description 
    });

    return res.status(201).json({
        success: true,
        message: 'Categoría creada exitosamente',
        category
    });
});

// 2. Listar todas las categorías (Público/Cualquier usuario logueado)
export const getCategories = asyncHandler(async (req, res) => {
    const categories = await Category.findAll();
    
    return res.status(200).json({
        success: true,
        count: categories.length,
        categories
    });
});

// 3. Actualizar Categoría (Solo ADMIN)
export const updateCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;

    const category = await Category.findByPk(id);

    if (!category) {
        return res.status(404).json({ 
            success: false, 
            message: 'Categoría no encontrada' 
        });
    }

    if (category.Name === 'GENERAL') {
        return res.status(400).json({ 
            success: false, 
            message: 'La categoría principal no puede ser modificada' 
        });
    }

    if (name) category.Name = name.toUpperCase();
    if (description) category.Description = description;

    await category.save();

    return res.status(200).json({
        success: true,
        message: 'Categoría actualizada correctamente',
        category
    });
});

// 4. Eliminar Categoría (Solo ADMIN)
export const deleteCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const category = await Category.findByPk(id);

    if (!category) {
        return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
    }

    if (category.Name === 'GENERAL') {
        return res.status(400).json({ success: false, message: 'No se puede eliminar la categoría por defecto' });
    }

    // 2. Lógica de reasignación: Buscar la categoría GENERAL para obtener su ID real
    const defaultCategory = await Category.findOne({ where: { Name: 'GENERAL' } });

    // 3. Mover todos los posts de la categoría que se va a borrar hacia la categoría GENERAL
    await Post.update(
        { category_id: defaultCategory.Id }, 
        { where: { category_id: id } }
    );

    // 4. Ahora sí, eliminar la categoría
    await category.destroy();

    return res.status(200).json({
        success: true,
        message: 'Categoría eliminada y publicaciones reasignadas a GENERAL'
    });
});

// Función para inicializar la categoría por defecto (Seeder)
export const seedDefaultCategory = async () => {
    try {
        const [category, created] = await Category.findOrCreate({
            where: { Name: 'GENERAL' },
            defaults: {
                Description: 'Categoría principal para publicaciones sin clasificar.'
            }
        });
        if (created) {
            console.log('✅ Categoría "GENERAL" creada por defecto.');
        }
    } catch (error) {
        console.error('❌ Error al crear la categoría por defecto:', error.message);
    }
};