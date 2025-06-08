'use strict';
module.exports = (sequelize, DataTypes) => {
  const payments = sequelize.define('payments', {
    payment_provider: DataTypes.STRING,
    api_key: DataTypes.STRING,
    is_tax_enable: DataTypes.BOOLEAN,
    tax_service: DataTypes.STRING,
  }, {
    tableName: 'payments',
    underscored: true,
  });
  return payments;
};
