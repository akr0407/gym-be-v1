'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('roles', [
      { id: 1, name: 'admin', created_at: new Date(), updated_at: new Date() },
      { id: 2, name: 'staff', created_at: new Date(), updated_at: new Date() },
      { id: 3, name: 'instructor', created_at: new Date(), updated_at: new Date() },
      { id: 4, name: 'member', created_at: new Date(), updated_at: new Date() },
    ])
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('roles', null, {})
  },
}
