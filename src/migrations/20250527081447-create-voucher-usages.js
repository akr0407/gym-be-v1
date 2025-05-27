'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('voucher_usages', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      voucher_id: {
        type: Sequelize.UUID,
        references: {
          model: 'vouchers',
          key: 'uuid'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      user_id: {
        type: Sequelize.UUID,
        references: {
          model: 'users',
          key: 'uuid'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      used_at: Sequelize.DATE,
      deleted_at: Sequelize.DATE,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE
    })
  },
  async down(queryInterface) {
    await queryInterface.dropTable('voucher_usages')
  }
}
