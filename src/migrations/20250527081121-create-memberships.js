'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('memberships', {
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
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
      membership_type_id: {
        type: Sequelize.UUID,
        references: {
          model: 'membership_types',
          key: 'uuid'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      start_date: Sequelize.DATEONLY,
      end_date: Sequelize.DATEONLY,
      remaining_visit: Sequelize.INTEGER,
      status: Sequelize.STRING,
      deleted_at: Sequelize.DATE,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('memberships')
  }
}
