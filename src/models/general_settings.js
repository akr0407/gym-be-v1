"use strict";
module.exports = (sequelize, DataTypes) => {
  const general_settings = sequelize.define(
    "general_settings",
    {
      gym_name: { type: DataTypes.STRING, allowNull: true },
      address: { type: DataTypes.TEXT, allowNull: true },
      phone: { type: DataTypes.STRING, allowNull: true },
      email: { type: DataTypes.STRING, allowNull: true },
      slogan: { type: DataTypes.STRING, allowNull: true },
      logo_url: { type: DataTypes.STRING, allowNull: true },
      open_hour: { type: DataTypes.STRING, allowNull: true },
      close_hour: { type: DataTypes.STRING, allowNull: true },
      operational_days: { type: DataTypes.JSON, allowNull: true },
      currency: { type: DataTypes.STRING, allowNull: true },
      is_maintenance: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: true,
      },
      footer: { type: DataTypes.STRING, allowNull: true },
      background_img: { type: DataTypes.STRING, allowNull: true },
    },
    {
      tableName: "general_settings",
      underscored: true,
    }
  );
  return general_settings;
};
