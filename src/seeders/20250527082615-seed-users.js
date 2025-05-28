'use strict';
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const password = await bcrypt.hash('admin123', 10); // ganti sesuai kebutuhan

    await queryInterface.bulkInsert('users', [
      {
        uuid: uuidv4(),
        email: 'admin@example.com',
        password,
        role_id: 1, // pastikan ini ID role 'admin'
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('users', { email: 'admin@example.com' }, {});
  }
};
