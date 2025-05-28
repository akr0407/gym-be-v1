const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class user extends Model {
    static associate(models) {
      user.hasOne(models.member, { foreignKey: 'user_uuid', as: 'member' });
      user.hasOne(models.instructor, { foreignKey: 'user_uuid', as: 'instructor' });
      user.belongsTo(models.role, { foreignKey: 'role_id', as: 'role' });
    }
  }

  user.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'user',
    tableName: 'users',
    underscored: true,
    timestamps: true,
    paranoid: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at'
  });

  return user;
};
