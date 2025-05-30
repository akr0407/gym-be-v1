'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('membership_types', [
      {
        uuid: uuidv4(),
        packet: 'Trial Pass',
        packet_type: 'daily',
        price: 30000,
        duration: 1,
        visit_limit: 1,
        status: 'active',
        desc: 'Satu hari trial member',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        packet: 'Monthly Full Access',
        packet_type: 'monthly',
        price: 800000,
        duration: 30,
        visit_limit: null,
        status: 'active',
        desc: 'Akses full 1 bulan',
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('membership_types', null, {});
  }
};
