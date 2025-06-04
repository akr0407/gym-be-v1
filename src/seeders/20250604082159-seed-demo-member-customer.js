'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface) => {

    // === SEED MEMBER ===
    const members = [
      {
        uuid: uuidv4(),
        name: 'Siti Nurhaliza',
        gender: 'female',
        phone: '081234567891',
        email: 'siti@example.com',
        birth_date: '1990-05-01',
        address: 'Jl. Merpati No. 1',
        status: 'active',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Andi Wijaya',
        gender: 'male',
        phone: '081234567892',
        email: 'andi@example.com',
        birth_date: '1988-07-15',
        address: 'Jl. Rajawali No. 2',
        status: 'expired',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Lina Marlina',
        gender: 'female',
        phone: '081234567893',
        email: 'lina@example.com',
        birth_date: '1992-03-10',
        address: 'Jl. Kenari No. 3',
        status: 'pending',
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    // Insert members
    await queryInterface.bulkInsert('members', members, {});

    // === SEED CUSTOMER ===
    const customers = [
      {
        uuid: uuidv4(),
        name: 'Siti Nurhaliza',
        email: 'siti@example.com',
        phone: '081234567891',
        member_uuid: members[0].uuid,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Andi Wijaya',
        email: 'andi@example.com',
        phone: '081234567892',
        member_uuid: members[1].uuid,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Budi Guest',
        email: 'budi.guest@example.com',
        phone: '081234567800',
        member_uuid: null,
        created_at: new Date(),
        updated_at: new Date()
      }
    ];

    await queryInterface.bulkInsert('customers', customers, {});
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('customers', null, {});
    await queryInterface.bulkDelete('members', null, {});
  }
};
