'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class class_package extends Model {
    static associate(models) {
      class_package.belongsTo(models.class_template, { foreignKey: 'class_template_id', as: 'template' });
      class_package.hasMany(models.class_access_credit, { foreignKey: 'class_package_id', as: 'credits' });
    }
  }

  class_package.init({
    name: DataTypes.STRING,
    price: DataTypes.INTEGER,
    total_sessions: DataTypes.INTEGER,
    valid_days: DataTypes.INTEGER,
    class_template_id: DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'class_package',
    tableName: 'class_packages',
    underscored: true,
    paranoid: true,
  });

  return class_package;
};
