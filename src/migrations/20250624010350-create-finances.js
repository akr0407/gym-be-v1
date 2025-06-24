'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('finances', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      enable_shift_cash: { type: Sequelize.BOOLEAN, defaultValue: false },
      enable_export_excel: { type: Sequelize.BOOLEAN, defaultValue: false },
      enable_commission_system: { type: Sequelize.BOOLEAN, defaultValue: false },
      default_commission_percent: { type: Sequelize.INTEGER, defaultValue: 0 },
      enable_approval_expense: { type: Sequelize.BOOLEAN, defaultValue: false },
      enable_reminder_close_cash: { type: Sequelize.BOOLEAN, defaultValue: false },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('finances');
  }
};
