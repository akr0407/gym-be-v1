'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('general_settings', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      gym_name: Sequelize.STRING,
      address: Sequelize.TEXT,
      phone: Sequelize.STRING,
      email: Sequelize.STRING,
      slogan: Sequelize.STRING,
      logo_url: Sequelize.STRING,
      open_hour: Sequelize.STRING,
      close_hour: Sequelize.STRING,
      operational_days: Sequelize.JSON, // e.g. { "senin": true, "selasa": false, ... }
      currency: Sequelize.STRING,
      is_maintenance: { type: Sequelize.BOOLEAN, defaultValue: false },
      footer: Sequelize.STRING,
      background_img: Sequelize.STRING,
      created_at: Sequelize.DATE,
      updated_at: Sequelize.DATE,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('general_settings');
  }
};
