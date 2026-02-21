import { Router } from 'express';
import { 
    createPost, 
    getPosts, 
    updatePost, 
    deletePost 
} from './post.controller.js';
import { validateJWT } from '../../middlewares/validate-JWT.js';
import multer from 'multer';

// Configuración básica de Multer para guardar temporalmente en la carpeta 'uploads'
const upload = multer({ dest: 'uploads/' });

const router = Router();

// Ver todas las publicaciones
router.get('/', validateJWT, getPosts);

// Crear una publicación - Se añade 'upload.single('image')'
// 'image' debe ser el nombre de la KEY en el form-data de Postman
router.post('/', [validateJWT, upload.single('image')], createPost);

// Editar una publicación - También se añade el middleware para poder cambiar la foto
router.put('/:id', [validateJWT, upload.single('image')], updatePost);

// Eliminar una publicación
router.delete('/:id', validateJWT, deletePost);

export default router;