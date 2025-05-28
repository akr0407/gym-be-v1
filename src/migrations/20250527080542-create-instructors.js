'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('instructors', {
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true
      },
      name: Sequelize.STRING,
      email: Sequelize.STRING,
      phone: Sequelize.STRING,
      address: Sequelize.TEXT,
      status: {
        type: Sequelize.ENUM('active', 'pending', 'expired', 'suspended'),
        defaultValue: 'pending'
      },
      specialization: Sequelize.STRING,
      user_uuid: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
      deleted_at: Sequelize.DATE
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('instructors');
  }
};
