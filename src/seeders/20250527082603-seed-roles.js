'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('roles', [
      { uuid: crypto.randomUUID(), name: 'admin', created_at: new Date(), updated_at: new Date() },
      { uuid: crypto.randomUUID(), name: 'staff', created_at: new Date(), updated_at: new Date() },
      { uuid: crypto.randomUUID(), name: 'instructor', created_at: new Date(), updated_at: new Date() },
      { uuid: crypto.randomUUID(), name: 'member', created_at: new Date(), updated_at: new Date() },
    ])
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('roles', null, {})
  }
}
