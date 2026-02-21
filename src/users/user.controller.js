import argon2 from 'argon2';
import { asyncHandler } from '../../middlewares/server-genericError-handler.js';
import { validateJWT } from '../../middlewares/validate-JWT.js';
import { findUserById } from '../../helpers/user-db.js';
import {
    getUserRoleNames,
    getUsersByRole as repoGetUsersByRole,
    setUserSingleRole,
} from '../../helpers/role-db.js';
import { ALLOWED_ROLES, ADMIN_ROLE } from '../../helpers/role-constants.js';
import { buildUserResponse } from '../../utils/user-helpers.js';
import { sequelize } from '../../configs/db.js';
import { uploadImage } from '../../helpers/cloudinary-service.js'; // Importación necesaria

const ensureAdmin = async (req) => {
    const currentUserId = req.userId;
    if (!currentUserId) return false;
    const roles =
        req.user?.UserRoles?.map((ur) => ur.Role?.Name).filter(Boolean) ??
        (await getUserRoleNames(currentUserId));
    return roles.includes(ADMIN_ROLE);
};

export const updateUserRole = [
    validateJWT,
    asyncHandler(async (req, res) => {
        if (!(await ensureAdmin(req))) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const { userId } = req.params;
        const { roleName } = req.body || {};

        const normalized = (roleName || '').trim().toUpperCase();
        if (!ALLOWED_ROLES.includes(normalized)) {
            return res.status(400).json({
                success: false,
                message: 'Role not allowed. Use ADMIN_ROLE or USER_ROLE',
            });
        }

        const user = await findUserById(userId);
        if (!user) {
            return res
                .status(404)
                .json({ success: false, message: 'User not found' });
        }

        const { updatedUser } = await setUserSingleRole(
            user,
            normalized,
            sequelize
        );

        return res.status(200).json(buildUserResponse(updatedUser));
    }),
];

export const getUserRoles = [
    validateJWT,
    asyncHandler(async (req, res) => {
        const { userId } = req.params;
        const roles = await getUserRoleNames(userId);
        return res.status(200).json(roles);
    }),
];

export const getUsersByRole = [
    validateJWT,
    asyncHandler(async (req, res) => {
        if (!(await ensureAdmin(req))) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const { roleName } = req.params;
        const normalized = (roleName || '').trim().toUpperCase();
        if (!ALLOWED_ROLES.includes(normalized)) {
            return res.status(400).json({
                success: false,
                message: 'Role not allowed. Use ADMIN_ROLE or USER_ROLE',
            });
        }

        const users = await repoGetUsersByRole(normalized);
        const payload = users.map(buildUserResponse);
        return res.status(200).json(payload);
    }),
];

export const updateProfile = asyncHandler(async (req, res) => {
    const userId = req.userId; 
    const { name, surname, username, currentPassword, newPassword } = req.body;

    const user = await findUserById(userId);
    
    if (!user) {
        return res.status(404).json({ 
            success: false, 
            message: 'Usuario no encontrado' 
        });
    }

    // 1. Lógica de Imagen (Cloudinary)
    if (req.file) {
        try {
            const imageUrl = await uploadImage(req.file.path, req.file.originalname);
            user.ProfilePicture = imageUrl; 
        } catch (error) {
            console.error("Error al subir imagen de perfil:", error);
        }
    }

    // 2. Lógica para cambio de contraseña
    if (newPassword) {
        if (!currentPassword) {
            return res.status(400).json({ 
                success: false, 
                message: 'Debe ingresar la contraseña anterior para establecer una nueva' 
            });
        }

        const isMatch = await argon2.verify(user.Password, currentPassword);
        
        if (!isMatch) {
            return res.status(400).json({ 
                success: false, 
                message: 'La contraseña actual no coincide' 
            });
        }

        user.Password = await argon2.hash(newPassword);
    }

    // 3. Actualización de campos básicos
    if (name) user.Name = name;
    if (surname) user.Surname = surname;
    if (username) user.Username = username;

    await user.save();

    return res.status(200).json({
        success: true,
        message: 'Perfil actualizado exitosamente',
        data: buildUserResponse(user)
    });
});