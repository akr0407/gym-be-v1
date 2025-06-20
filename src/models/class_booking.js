'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class class_booking extends Model {
    static associate(models) {
      class_booking.belongsTo(models.class_session, { foreignKey: 'class_session_id', as: 'session' });
      class_booking.belongsTo(models.class_access_credit, { foreignKey: 'class_access_id', as: 'credit' });
    }
  }

  class_booking.init({
    class_session_id: DataTypes.INTEGER,
    buyer_uuid: DataTypes.UUID,
    class_access_id: DataTypes.INTEGER,
    status: DataTypes.ENUM('booked', 'attended', 'cancelled'),
  }, {
    sequelize,
    modelName: 'class_booking',
    tableName: 'class_bookings',
    underscored: true,
    paranoid: true,
  });

  return class_booking;
};
