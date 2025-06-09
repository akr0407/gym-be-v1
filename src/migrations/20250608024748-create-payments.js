"use strict";
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("payments", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      payment_provider: { type: Sequelize.STRING, allowNull: true },
      api_key: { type: Sequelize.STRING, allowNull: true },
      is_tax_enable: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: true,
      },
      tax_service: { type: Sequelize.STRING, allowNull: true },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("payments");
  },
};
