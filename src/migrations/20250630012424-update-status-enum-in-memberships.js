'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('memberships', 'status', {
      type: Sequelize.ENUM('active', 'expired', 'upcoming', 'cancelled'),
      allowNull: false,
      defaultValue: 'active'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Mengembalikan ke definisi ENUM semula jika di-rollback
    await queryInterface.changeColumn('memberships', 'status', {
      type: Sequelize.ENUM('active', 'expired', 'upcoming'),
      allowNull: false,
      defaultValue: 'active'
    });
  }
};