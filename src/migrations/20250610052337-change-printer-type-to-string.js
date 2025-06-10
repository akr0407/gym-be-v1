'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('printers', 'printer_type', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('printers', 'printer_type', {
      type: Sequelize.ENUM('struk', 'kitchen', 'bar'),
      allowNull: true,
    });
  }
};
