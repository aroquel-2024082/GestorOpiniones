import { Router } from 'express';
import {
    updateUserRole,
    getUserRoles,
    getUsersByRole,
    updateProfile 
} from './user.controller.js';
import { validateJWT } from '../../middlewares/validate-JWT.js';
import { validateUpdatePassword } from '../../middlewares/validation.js';
import multer from 'multer'; // <--- AGREGAR ESTA

// Configuración de Multer (Carpeta temporal para procesar la imagen)
const upload = multer({ dest: 'uploads/' }); 

const router = Router();

// --- GESTIÓN DE PERFIL ---

// Se agrega 'upload.single('image')' para que el controlador reciba la foto
router.put(
    '/update-profile', 
    [validateJWT, upload.single('image'), validateUpdatePassword], 
    updateProfile
);


// --- GESTIÓN DE ROLES (ADMIN ONLY) ---

router.put('/:userId/role', ...updateUserRole);

router.get('/:userId/roles', ...getUserRoles);

router.get('/by-role/:roleName', ...getUsersByRole);

export default router;