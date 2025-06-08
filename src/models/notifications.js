'use strict';
module.exports = (sequelize, DataTypes) => {
  const notifications = sequelize.define('notifications', {
    enable_notif_email: DataTypes.BOOLEAN,
    enable_notif_sms: DataTypes.BOOLEAN,
    enable_notif_wa: DataTypes.BOOLEAN,
    send_reminder_days: DataTypes.INTEGER,
  }, {
    tableName: 'notifications',
    underscored: true,
  });
  return notifications;
};
