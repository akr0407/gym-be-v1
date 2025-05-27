'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('instructor_classes', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      instructor_id: {
        type: Sequelize.UUID,
        references: {
          model: 'instructors',
          key: 'uuid'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      class_id: {
        type: Sequelize.UUID,
        references: {
          model: 'classes',
          key: 'uuid'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      deleted_at: Sequelize.DATE,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('instructor_classes')
  }
}
