import { DataTypes } from 'sequelize';
import { sequelize } from '../../configs/db.js';

export const Category = sequelize.define(
    'Category',
    {
        Id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'id',
        },
        Name: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: {
                msg: 'Esta categoría ya existe.'
            },
            field: 'name',
            validate: {
                notEmpty: { msg: 'El nombre de la categoría es obligatorio.' },
                len: {
                    args: [3, 50],
                    msg: 'El nombre de la categoría debe tener entre 3 y 50 caracteres.'
                }
            },
        },
        Description: {
            type: DataTypes.STRING(255),
            allowNull: true,
            field: 'description',
            validate: {
                len: {
                    args: [0, 255],
                    msg: 'La descripción no puede exceder los 255 caracteres.'
                }
            }
        }
    },
    {
        tableName: 'categories',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
    }
);