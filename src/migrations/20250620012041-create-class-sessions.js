// migrations/xxxxxx-create-class-sessions.js
'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('class_sessions', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      class_template_id: {
        type: Sequelize.INTEGER,
        references: { model: 'class_templates', key: 'id' },
      },
      instructor_uuid: {
        type: Sequelize.UUID,
        references: { model: 'instructors', key: 'uuid' },
      },
      schedule_date: Sequelize.DATEONLY,
      start_time: Sequelize.TIME,
      end_time: Sequelize.TIME,
      quota: Sequelize.INTEGER,
      location: Sequelize.STRING,
      status: Sequelize.ENUM('scheduled', 'cancelled', 'done'),
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
      deleted_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('class_sessions');
  },
};
