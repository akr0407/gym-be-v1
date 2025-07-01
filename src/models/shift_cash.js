'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class shift_cash extends Model {
    static associate(models) {
      // Perbaikan: Menggunakan models.user (singular) sesuai dengan modelName di users.js
      shift_cash.belongsTo(models.user, {
        foreignKey: 'opened_by',
        as: 'opener'
      });
      shift_cash.belongsTo(models.user, {
        foreignKey: 'closed_by',
        as: 'closer'
      });
    }
  }

  shift_cash.init({
    opened_at: DataTypes.DATE,
    closed_at: DataTypes.DATE,
    status: DataTypes.ENUM('open', 'closed'),
    opening_balance: DataTypes.INTEGER,
    closing_balance: DataTypes.INTEGER,
    opened_by: {
      type: DataTypes.CHAR(36).BINARY,
      allowNull: true
    },
    closed_by: {
      type: DataTypes.CHAR(36).BINARY,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'shift_cash',
    tableName: 'shift_cash',
    underscored: true,
    timestamps: true, // Sesuaikan jika perlu
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return shift_cash;
};