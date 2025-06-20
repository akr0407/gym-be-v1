// migrations/xxxxxx-create-class-bookings.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('class_bookings', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      class_session_id: {
        type: Sequelize.INTEGER,
        references: { model: 'class_sessions', key: 'id' },
      },
      buyer_uuid: Sequelize.UUID,
      class_access_id: {
        type: Sequelize.INTEGER,
        references: { model: 'class_access_credits', key: 'id' },
      },
      status: Sequelize.ENUM('booked', 'attended', 'cancelled'),
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
      deleted_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('class_bookings');
  },
};
