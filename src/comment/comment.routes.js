'use strict';

import { Router } from 'express';
import { 
    addComment, 
    updateComment, 
    deleteComment 
} from './comment.controller.js';
import { validateJWT } from '../../middlewares/validate-JWT.js';

const router = Router();

// 1. Agregar comentario (Cualquier usuario logueado)
router.post(
    '/', 
    [validateJWT], 
    addComment
);

// 2. Editar comentario (Solo el dueño - validado en el controlador)
router.put(
    '/:id', 
    [validateJWT], 
    updateComment
);

// 3. Eliminar comentario (Solo el dueño - validado en el controlador)
router.delete(
    '/:id', 
    [validateJWT], 
    deleteComment
);

export default router;