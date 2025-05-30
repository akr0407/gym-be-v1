'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('vouchers', [
      {
        uuid: uuidv4(),
        code: 'MEMBER10',
        type: 'percent',
        value: 10,
        target: 'member',
        max_uses: 100,
        used_count: 0,
        min_transaction: 50000,
        status: 'active',
        description: 'Diskon 10% khusus member',
        valid_from: new Date(),
        valid_until: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        code: 'GUEST5000',
        type: 'fixed',
        value: 5000,
        target: 'guest',
        max_uses: 50,
        used_count: 0,
        min_transaction: 30000,
        status: 'active',
        description: 'Diskon Rp 5000 untuk pelanggan guest',
        valid_from: new Date(),
        valid_until: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('vouchers', null, {});
  }
};
