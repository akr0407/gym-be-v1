'use strict';
module.exports = (sequelize, DataTypes) => {
  const finances = sequelize.define('finances', {
    enable_shift_cash: DataTypes.BOOLEAN,
    enable_export_excel: DataTypes.BOOLEAN,
    enable_commission_system: DataTypes.BOOLEAN,
    default_commission_percent: DataTypes.INTEGER,
    enable_approval_expense: DataTypes.BOOLEAN,
    enable_reminder_close_cash: DataTypes.BOOLEAN
  }, {
    tableName: 'finances',
    underscored: true,
  });
  return finances;
};
