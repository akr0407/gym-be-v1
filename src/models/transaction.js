const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class transaction extends Model {
    static associate(models) {
      transaction.belongsTo(models.customer, {
        foreignKey: 'customer_uuid',
        as: 'customer'
      });

      transaction.belongsTo(models.member, {
        foreignKey: 'member_uuid',
        as: 'member'
      });

      transaction.hasMany(models.transaction_item, {
        foreignKey: 'transaction_uuid',
        as: 'items'
      });
    }
  }

  transaction.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    customer_uuid: {
      type: DataTypes.UUID,
      allowNull: false
    },
    member_uuid: {
      type: DataTypes.UUID,
      allowNull: true
    },
    voucher_code: DataTypes.STRING,
    payment_method: DataTypes.ENUM('cash', 'transfer', 'qris'),
    paid_amount: DataTypes.INTEGER,
    change_amount: DataTypes.INTEGER,
    total: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    discount: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    tax_amount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    final_total: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('completed', 'refunded', 'failed'),
      allowNull: false,
      defaultValue: 'completed'
    },
    notes: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'transaction',
    tableName: 'transactions',
    underscored: true,
    paranoid: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at'
  });

  return transaction;
};
