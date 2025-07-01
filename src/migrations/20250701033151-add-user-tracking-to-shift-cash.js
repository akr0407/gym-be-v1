'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('shift_cash', 'opened_by', {
      // PERUBAHAN DI SINI: Menambahkan .BINARY agar cocok dengan 'latin1_bin'
      type: Sequelize.CHAR(36).BINARY, 
      allowNull: true,
      references: {
        model: 'users',
        key: 'uuid',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    
    await queryInterface.addColumn('shift_cash', 'closed_by', {
      // PERUBAHAN DI SINI: Menambahkan .BINARY agar cocok dengan 'latin1_bin'
      type: Sequelize.CHAR(36).BINARY,
      allowNull: true,
      references: {
        model: 'users',
        key: 'uuid',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('shift_cash', 'opened_by');
    await queryInterface.removeColumn('shift_cash', 'closed_by');
  }
};