'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('printers', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      url_print_agent: Sequelize.STRING,
      printer: Sequelize.STRING,
      printer_type: Sequelize.ENUM('struk', 'kitchen', 'bar'),
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('printers');
  }
};
