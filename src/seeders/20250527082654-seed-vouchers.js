'use strict'
const crypto = require('crypto')

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('vouchers', [
      {
        uuid: crypto.randomUUID(),
        code: 'GYM50',
        description: 'Diskon 50K pembelian pertama',
        discount_type: 'fixed',
        discount_value: 50000,
        active_from: new Date(),
        active_until: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        usage_limit: 100,
        usage_count: 0,
        created_at: new Date(),
        updated_at: new Date()
      }
    ])
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('vouchers', null, {})
  }
}
