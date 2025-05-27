'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('membership_types', {
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      name: Sequelize.STRING,
      price: Sequelize.INTEGER,
      duration_month: Sequelize.INTEGER,
      visit_limit: Sequelize.INTEGER,
      deleted_at: Sequelize.DATE,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('membership_types')
  }
}
