"use strict";
module.exports = (sequelize, DataTypes) => {
  const notifications = sequelize.define(
    "notifications",
    {
      enable_notif_email: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: true,
      },
      enable_notif_sms: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: true,
      },
      enable_notif_wa: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: true,
      },
      send_reminder_days: {
        type: DataTypes.INTEGER,
        defaultValue: 3,
        allowNull: true,
      },
    },
    {
      tableName: "notifications",
      underscored: true,
    }
  );
  return notifications;
};
