'use strict'
const bcrypt = require('bcryptjs')
const crypto = require('crypto')

module.exports = {
  async up(queryInterface, Sequelize) {
    const hashed = await bcrypt.hash('admin123', 10)

    const [roles] = await queryInterface.sequelize.query(
      `SELECT uuid FROM roles WHERE name = 'admin' LIMIT 1`
    )

    await queryInterface.bulkInsert('users', [
      {
        uuid: crypto.randomUUID(),
        name: 'Super Admin',
        email: 'admin@gym.test',
        password: hashed,
        role_id: roles[0].uuid,
        created_at: new Date(),
        updated_at: new Date()
      }
    ])
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', null, {})
  }
}
