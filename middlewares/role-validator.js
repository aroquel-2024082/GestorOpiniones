import { ADMIN_ROLE } from '../helpers/role-constants.js';
import { getUserRoleNames } from '../helpers/role-db.js';

export const isAdmin = async (req, res, next) => {
    try {
        const userId = req.userId;
        const roles = await getUserRoleNames(userId);

        if (!roles.includes(ADMIN_ROLE)) {
            return res.status(403).json({
                success: false,
                message: 'Acceso denegado: Se requieren permisos de Administrador'
            });
        }

        next();
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Error validando permisos' });
    }
};