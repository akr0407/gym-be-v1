'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('membership_types', [
      {
        uuid: uuidv4(),
        packet: 'Daily Pass',
        packet_type: 'daily',
        price: 50000,
        duration: 1,
        visit_limit: 1,
        status: 'active',
        desc: 'Access to gym for one day',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        packet: 'Weekly Warrior',
        packet_type: 'weekly',
        price: 200000,
        duration: 7,
        visit_limit: 5,
        status: 'active',
        desc: '5x visits within 7 days',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        packet: 'Monthly Unlimited',
        packet_type: 'monthly',
        price: 750000,
        duration: 30,
        visit_limit: null,
        status: 'active',
        desc: 'Unlimited access for one month',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        uuid: uuidv4(),
        packet: 'Annual Beast',
        packet_type: 'yearly',
        price: 8000000,
        duration: 365,
        visit_limit: null,
        status: 'inactive',
        desc: '1-year access, currently inactive',
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('membership_types', null, {});
  }
};
