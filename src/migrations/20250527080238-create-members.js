'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('members', {
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      name: Sequelize.STRING,
      gender: Sequelize.ENUM('male', 'female'),
      phone: Sequelize.STRING,
      email: Sequelize.STRING,
      birth_date: Sequelize.DATEONLY,
      address: Sequelize.TEXT,
      status: {
        type: Sequelize.ENUM('active', 'pending', 'expired', 'suspended'),
        defaultValue: 'pending'
      },
      user_uuid: {
        type: Sequelize.UUID,
        allowNull: true
      },
      deleted_at: Sequelize.DATE,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('members')
  }
}
