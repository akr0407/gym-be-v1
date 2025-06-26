module.exports = (sequelize, DataTypes) => {
  const shift_cash = sequelize.define('shift_cash', {
    opened_at: DataTypes.DATE,
    closed_at: DataTypes.DATE,
    status: DataTypes.ENUM('open', 'closed'),
    opening_balance: DataTypes.INTEGER,
    closing_balance: DataTypes.INTEGER
  }, {
    tableName: 'shift_cash',
    underscored: true
  });

  return shift_cash;
};
