'use strict'
const crypto = require('crypto')

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('products', [
      {
        uuid: crypto.randomUUID(),
        name: 'Protein Shake',
        price: 40000,
        stock: 100,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: crypto.randomUUID(),
        name: 'Towel',
        price: 25000,
        stock: 200,
        created_at: new Date(),
        updated_at: new Date()
      }
    ])
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('products', null, {})
  }
}
