import { DataTypes } from 'sequelize';
import { sequelize } from '../../configs/db.js';
import { User } from '../users/user.model.js';
import { Category } from '../categories/category.model.js';

export const Post = sequelize.define(
    'Post',
    {
        Id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'id',
        },
        Title: {
            type: DataTypes.STRING(100),
            allowNull: false,
            field: 'title',
        },
        Content: {
            type: DataTypes.TEXT,
            allowNull: false,
            field: 'content',
        },
        Image: {
            type: DataTypes.STRING,
            allowNull: true, // No es obligatoria
            defaultValue: 'imagen-default.jpg',
            field: 'image_url',
        }
    },
    {
        tableName: 'posts',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
    }
);

// --- RELACIONES ---

// Un Usuario tiene muchos Posts
User.hasMany(Post, { foreignKey: 'author_id' });
Post.belongsTo(User, { foreignKey: 'author_id', as: 'author' });

// Una Categoría tiene muchos Posts
Category.hasMany(Post, { foreignKey: 'category_id' });
Post.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });