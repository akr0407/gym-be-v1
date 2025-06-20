'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class class_access_credit extends Model {
    static associate(models) {
      class_access_credit.belongsTo(models.class_package, { foreignKey: 'class_package_id', as: 'package' });
      class_access_credit.hasMany(models.class_booking, { foreignKey: 'class_access_id', as: 'bookings' });
    }
  }

  class_access_credit.init({
    buyer_uuid: DataTypes.UUID,
    class_package_id: DataTypes.INTEGER,
    remaining_sessions: DataTypes.INTEGER,
    valid_until: DataTypes.DATEONLY,
    source_transaction: DataTypes.UUID,
  }, {
    sequelize,
    modelName: 'class_access_credit',
    tableName: 'class_access_credits',
    underscored: true,
    paranoid: true,
  });

  return class_access_credit;
};
