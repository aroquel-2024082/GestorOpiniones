'use strict';

import { DataTypes } from 'sequelize';
import { sequelize } from '../../configs/db.js';
import { User } from '../users/user.model.js';
import { Post } from '../post/post.model.js';

export const Comment = sequelize.define(
    'Comment',
    {
        Id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'id',
        },
        Text: {
            type: DataTypes.TEXT,
            allowNull: false,
            field: 'comment_text',
        }
    },
    {
        tableName: 'comments',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
    }
);

// --- RELACIONES PARA INTEGRIDAD DE DATOS ---

// Un Usuario puede escribir muchos comentarios
User.hasMany(Comment, { foreignKey: 'author_id', onDelete: 'CASCADE' });
Comment.belongsTo(User, { foreignKey: 'author_id', as: 'author' });

// Un Post puede recibir muchos comentarios
Post.hasMany(Comment, { foreignKey: 'post_id', onDelete: 'CASCADE' });
Comment.belongsTo(Post, { foreignKey: 'post_id', as: 'post' });

export default Comment;