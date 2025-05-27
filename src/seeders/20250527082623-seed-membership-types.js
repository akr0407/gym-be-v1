'use strict'
const crypto = require('crypto')

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('membership_types', [
      {
        uuid: crypto.randomUUID(),
        name: 'Monthly Pass',
        price: 250000,
        duration_month: 1,
        visit_limit: 30,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: crypto.randomUUID(),
        name: 'Annual VIP',
        price: 2500000,
        duration_month: 12,
        visit_limit: 999,
        created_at: new Date(),
        updated_at: new Date()
      }
    ])
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('membership_types', null, {})
  }
}
