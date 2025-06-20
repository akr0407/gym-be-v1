'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('transaction_items', 'item_type', {
      type: Sequelize.ENUM('product', 'membership', 'class'),
      allowNull: false,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('transaction_items', 'item_type', {
      type: Sequelize.ENUM('product', 'membership'),
      allowNull: false,
    });
  },
};
