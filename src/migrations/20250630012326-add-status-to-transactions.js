'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('transactions', 'status', {
      type: Sequelize.ENUM('completed', 'refunded', 'failed'),
      allowNull: false,
      defaultValue: 'completed',
      after: 'final_total'     
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('transactions', 'status');
  }
};