"use strict";
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("notifications", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      enable_notif_email: { type: Sequelize.BOOLEAN, defaultValue: false, allowNull: true },
      enable_notif_sms: { type: Sequelize.BOOLEAN, defaultValue: false, allowNull: true },
      enable_notif_wa: { type: Sequelize.BOOLEAN, defaultValue: false, allowNull: true },
      send_reminder_days: { type: Sequelize.INTEGER, defaultValue: 3, allowNull: true },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("notifications");
  },
};
