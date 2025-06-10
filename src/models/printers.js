"use strict";
module.exports = (sequelize, DataTypes) => {
  const printers = sequelize.define(
    "printers",
    {
      url_print_agent: { type: DataTypes.STRING, allowNull: true },
      printer: { type: DataTypes.STRING, allowNull: true },
      printer_type: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      tableName: "printers",
      underscored: true,
    }
  );
  return printers;
};
