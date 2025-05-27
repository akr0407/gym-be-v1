'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('classes', {
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      name: Sequelize.STRING,
      schedule: Sequelize.STRING,
      location: Sequelize.STRING,
      deleted_at: Sequelize.DATE,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('classes')
  }
}
