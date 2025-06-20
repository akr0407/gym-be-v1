// migrations/xxxxxx-create-class-access-credits.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('class_access_credits', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      buyer_uuid: Sequelize.UUID,
      class_package_id: {
        type: Sequelize.INTEGER,
        references: { model: 'class_packages', key: 'id' },
      },
      remaining_sessions: Sequelize.INTEGER,
      valid_until: Sequelize.DATEONLY,
      source_transaction: Sequelize.UUID,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
      deleted_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('class_access_credits');
  },
};
