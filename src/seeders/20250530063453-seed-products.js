'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('products', [
      {
        uuid: uuidv4(),
        name: 'Air Mineral',
        price: 10000,
        stock: 100,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Shaker',
        price: 35000,
        stock: 30,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Protein Bar',
        price: 25000,
        stock: 50,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('products', null, {});
  }
};
