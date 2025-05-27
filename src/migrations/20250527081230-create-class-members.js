'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('class_members', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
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
      member_id: {
        type: Sequelize.UUID,
        references: {
          model: 'members',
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
    await queryInterface.dropTable('class_members')
  }
}
