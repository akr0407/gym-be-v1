'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('payments', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      payment_provider: Sequelize.STRING,
      api_key: Sequelize.STRING,
      is_tax_enable: { type: Sequelize.BOOLEAN, defaultValue: false },
      tax_service: Sequelize.STRING,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('payments');
  }
};
