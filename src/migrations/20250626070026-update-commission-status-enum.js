'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Rename ENUM lama
    await queryInterface.sequelize.query(`
      ALTER TABLE instructor_commissions 
      CHANGE status status ENUM('pending', 'approved', 'rejected') 
      NOT NULL DEFAULT 'pending';
    `);
  },

  async down(queryInterface, Sequelize) {
    // Rollback: hapus opsi 'rejected'
    await queryInterface.sequelize.query(`
      ALTER TABLE instructor_commissions 
      CHANGE status status ENUM('pending', 'approved') 
      NOT NULL DEFAULT 'pending';
    `);
  }
};
