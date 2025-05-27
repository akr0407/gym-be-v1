'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('operational_settings', {
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      open_hour: Sequelize.TIME,
      close_hour: Sequelize.TIME,
      active_days: Sequelize.JSON,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE
    })
  },
  async down(queryInterface) {
    await queryInterface.dropTable('operational_settings')
  }
}
