'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class attendance extends Model {
    static associate(models) {
      attendance.belongsTo(models.member, {
        foreignKey: 'member_uuid',
        targetKey: 'uuid',
        as: 'member'
      });
    }
  }

  attendance.init({
    member_uuid: DataTypes.UUID,
    checkin_time: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'attendance',
    tableName: 'attendances',
    paranoid: true,
    underscored: true
  });

  return attendance;
};
