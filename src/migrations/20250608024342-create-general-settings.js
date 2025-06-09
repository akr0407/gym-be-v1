'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('general_settings', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      gym_name: { type: Sequelize.STRING, allowNull: true },
      address: { type: Sequelize.TEXT, allowNull: true },
      phone: { type: Sequelize.STRING, allowNull: true },
      email: { type: Sequelize.STRING, allowNull: true },
      slogan: { type: Sequelize.STRING, allowNull: true },
      logo_url: { type: Sequelize.STRING, allowNull: true },
      open_hour: { type: Sequelize.STRING, allowNull: true },
      close_hour: { type: Sequelize.STRING, allowNull: true },
      operational_days: { type: Sequelize.JSON, allowNull: true },
      currency: { type: Sequelize.STRING, allowNull: true },
      is_maintenance: { type: Sequelize.BOOLEAN, defaultValue: false, allowNull: true },
      footer: { type: Sequelize.STRING, allowNull: true },
      background_img: { type: Sequelize.STRING, allowNull: true },
      created_at: { type: Sequelize.DATE,},
      updated_at: { type: Sequelize.DATE,},
      deleted_at: { type: Sequelize.DATE,}
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('general_settings');
  }
};
