'use strict';
module.exports = (sequelize, DataTypes) => {
  const general_settings = sequelize.define('general_settings', {
    gym_name: DataTypes.STRING,
    address: DataTypes.TEXT,
    phone: DataTypes.STRING,
    email: DataTypes.STRING,
    slogan: DataTypes.STRING,
    logo_url: DataTypes.STRING,
    open_hour: DataTypes.STRING,
    close_hour: DataTypes.STRING,
    operational_days: DataTypes.JSON,
    currency: DataTypes.STRING,
    is_maintenance: DataTypes.BOOLEAN,
    footer: DataTypes.STRING,
    background_img: DataTypes.STRING,
  }, {
    tableName: 'general_settings',
    underscored: true,
  });
  return general_settings;
};
