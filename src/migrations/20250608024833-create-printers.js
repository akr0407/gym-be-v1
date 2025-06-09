"use strict";
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("printers", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      url_print_agent: { type: Sequelize.STRING, allowNull: true },
      printer: { type: Sequelize.STRING, allowNull: true },
      printer_type: {
        type: Sequelize.ENUM("struk", "kitchen", "bar"),
        allowNull: true,
      },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("printers");
  },
};
