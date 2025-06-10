"use strict";
module.exports = (sequelize, DataTypes) => {
  const payments = sequelize.define(
    "payments",
    {
      payment_provider: { type: DataTypes.STRING, allowNull: true },
      api_key: { type: DataTypes.STRING, allowNull: true },
      is_tax_enable: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: true,
      },
      tax_service: { type: DataTypes.STRING, allowNull: true },
    },
    {
      tableName: "payments",
      underscored: true,
    }
  );
  return payments;
};
