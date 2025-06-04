'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();

    await queryInterface.bulkInsert('products', [
      {
        uuid: '22d278df-dab1-4587-8987-3a036f5c57e2', // sesuai dengan JSON transaksi test
        name: 'Nasi Goreng Spesial (Custom)',
        category: 'Makanan',
        price: 20000,
        status: 'active',
        is_stockable: false,
        stock: 0,
        desc: 'Nasi goreng bisa pilih topping & nasi',
        is_customized: true,
        custom_options: JSON.stringify([
          {
            label: 'Jumlah Telur',
            type: 'radio',
            options: [
              { label: '1x', price: 2000 },
              { label: '2x', price: 4000 },
              { label: '3x', price: 6000 }
            ]
          },
          {
            label: 'Jenis Nasi',
            type: 'radio',
            options: [
              { label: 'Nasi Putih', price: 0 },
              { label: 'Nasi Merah', price: 5000 },
              { label: 'Nasi Coklat', price: 3000 }
            ]
          }
        ]),
        created_at: now,
        updated_at: now
      },
      {
        uuid: uuidv4(),
        name: 'Air Mineral Botol',
        category: 'Minuman',
        price: 5000,
        status: 'active',
        is_stockable: true,
        stock: 100,
        desc: 'Air mineral kemasan 600ml',
        is_customized: false,
        custom_options: null,
        created_at: now,
        updated_at: now
      }
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('products', null, {});
  }
};
