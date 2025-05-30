'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('members', [
      {
        uuid: uuidv4(),
        name: 'Guest Customer',
        gender: null,
        phone: '081111222333',
        email: null,
        birth_date: null,
        address: null,
        status: 'active',
        is_guest: true,
        user_uuid: null,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('members', { name: 'Guest Customer' }, {});
  }
};
