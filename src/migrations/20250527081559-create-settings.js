'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('settings', {
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      key: Sequelize.STRING,
      value: Sequelize.TEXT,
      deleted_at: Sequelize.DATE,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE
    })
  },
  async down(queryInterface) {
    await queryInterface.dropTable('settings')
  }
}
