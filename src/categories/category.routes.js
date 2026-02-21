import { Router } from 'express';
import { 
    createCategory, 
    getCategories, 
    updateCategory, 
    deleteCategory 
} from './category.controller.js';
import { validateJWT } from '../../middlewares/validate-JWT.js';
import { isAdmin } from '../../middlewares/role-validator.js';

const router = Router();

// 1. Ver categorías: Cualquier usuario logueado puede
router.get('/', validateJWT, getCategories);

// 2. Rutas Protegidas: Solo para ADMIN_ROLE
// El orden importa: validateJWT extrae el ID, isAdmin verifica el Rol
router.post('/', [validateJWT, isAdmin], createCategory);
router.put('/:id', [validateJWT, isAdmin], updateCategory);
router.delete('/:id', [validateJWT, isAdmin], deleteCategory);

export default router;