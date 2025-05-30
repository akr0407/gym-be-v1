const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class voucher extends Model {
    static associate() {}
  }

  voucher.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    type: {
      type: DataTypes.ENUM('percent', 'fixed'),
      allowNull: false
    },
    value: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    target: {
      type: DataTypes.ENUM('member', 'guest', 'all'),
      allowNull: false,
      defaultValue: 'all'
    },
    max_uses: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    used_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    min_transaction: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: 'active'
    },
    description: DataTypes.TEXT,
    valid_from: DataTypes.DATE,
    valid_until: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'voucher',
    tableName: 'vouchers',
    underscored: true,
    paranoid: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at'
  });

  return voucher;
};
