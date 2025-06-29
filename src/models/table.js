'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class table extends Model {
    static associate(models) {
      // Definisikan asosiasi di sini jika ada
      // Contoh: table.hasMany(models.Transaction);
    }
  }
  table.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    status: {
        type: DataTypes.ENUM('available', 'occupied', 'inactive'),
        allowNull: false,
        defaultValue: 'available'
    }
  }, {
    sequelize,
    modelName: 'table',
    tableName: 'tables',
    underscored: true,
  });
  return table;
};