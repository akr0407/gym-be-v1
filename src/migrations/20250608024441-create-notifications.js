'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('notifications', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      enable_notif_email: { type: Sequelize.BOOLEAN, defaultValue: false },
      enable_notif_sms: { type: Sequelize.BOOLEAN, defaultValue: false },
      enable_notif_wa: { type: Sequelize.BOOLEAN, defaultValue: false },
      send_reminder_days: { type: Sequelize.INTEGER, defaultValue: 3 },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('notifications');
  }
};
