// migrations/xxxxxx-create-class-packages.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('class_packages', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING, allowNull: false },
      price: { type: Sequelize.INTEGER, allowNull: false },
      total_sessions: { type: Sequelize.INTEGER, allowNull: false },
      valid_days: { type: Sequelize.INTEGER, allowNull: false },
      class_template_id: {
        type: Sequelize.INTEGER,
        references: { model: 'class_templates', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
      deleted_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('class_packages');
  },
};
