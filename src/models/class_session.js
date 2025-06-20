'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class class_session extends Model {
    static associate(models) {
      class_session.belongsTo(models.class_template, { foreignKey: 'class_template_id', as: 'template' });
      class_session.belongsTo(models.instructor, { foreignKey: 'instructor_uuid', targetKey: 'uuid', as: 'instructor' });
      class_session.hasMany(models.class_booking, { foreignKey: 'class_session_id', as: 'bookings' });
    }
  }

  class_session.init({
    class_template_id: DataTypes.INTEGER,
    instructor_uuid: DataTypes.UUID,
    schedule_date: DataTypes.DATEONLY,
    start_time: DataTypes.TIME,
    end_time: DataTypes.TIME,
    quota: DataTypes.INTEGER,
    location: DataTypes.STRING,
    status: DataTypes.ENUM('scheduled', 'cancelled', 'done'),
  }, {
    sequelize,
    modelName: 'class_session',
    tableName: 'class_sessions',
    underscored: true,
    paranoid: true,
  });

  return class_session;
};
