'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vouchers', {
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      code: {
        type: Sequelize.STRING,
        unique: true,
        allowNull: false
      },
      description: Sequelize.STRING,
      discount_type: Sequelize.ENUM('percent', 'fixed'),
      discount_value: Sequelize.INTEGER,
      active_from: Sequelize.DATE,
      active_until: Sequelize.DATE,
      usage_limit: Sequelize.INTEGER,
      usage_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      deleted_at: Sequelize.DATE,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE
    })
  },
  async down(queryInterface) {
    await queryInterface.dropTable('vouchers')
  }
}
