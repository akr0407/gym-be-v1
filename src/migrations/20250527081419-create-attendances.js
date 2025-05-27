'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('attendances', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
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
      checkin_time: Sequelize.DATE,
      deleted_at: Sequelize.DATE,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE
    })
  },
  async down(queryInterface) {
    await queryInterface.dropTable('attendances')
  }
}
