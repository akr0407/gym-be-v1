'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('transaction_items', 'order_type', {
      type: Sequelize.ENUM('dine-in', 'take-away'), 
      allowNull: true,
      defaultValue: null,
      after: 'instructor_name'
    });
    
    await queryInterface.addColumn('transaction_items', 'table_name', {
      type: Sequelize.STRING,
      allowNull: true, // Kolom boleh kosong
      defaultValue: null,
      after: 'order_type' // Penempatan kolom setelah 'order_type'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Urutan penghapusan dibalik dari penambahan
    await queryInterface.removeColumn('transaction_items', 'table_name');
    await queryInterface.removeColumn('transaction_items', 'order_type');
  }
};