const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class member extends Model {
    static associate(models) {
      member.belongsTo(models.user, {
        foreignKey: 'user_uuid',
        targetKey: 'uuid',
        as: 'user'
      });
    }
  }

  member.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false
    },
    name: DataTypes.STRING,
    gender: DataTypes.ENUM('male', 'female'),
    phone: DataTypes.STRING,
    email: DataTypes.STRING,
    birth_date: DataTypes.DATEONLY,
    address: DataTypes.TEXT,
    status: {
      type: DataTypes.ENUM('active', 'pending', 'expired', 'suspended'),
      defaultValue: 'pending'
    },
    is_guest: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    user_uuid: {
      type: DataTypes.UUID,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'member',
    tableName: 'members',
    underscored: true,
    paranoid: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at'
  });

  return member;
};
