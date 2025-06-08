'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, Sequelize) => {
  class customer extends Model {
    static associate(models) {
      customer.belongsTo(models.member, {
        foreignKey: 'member_uuid',
        as: 'member'
      });

      customer.hasMany(models.transaction, {
        foreignKey: 'customer_uuid',
        as: 'transactions'
      });
      
    }
  }

  customer.init({
    uuid: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false
    },
    email: Sequelize.STRING,
    phone: Sequelize.STRING,
    member_uuid: {
      type: Sequelize.UUID,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'customer',
    tableName: 'customers',
    paranoid: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at'
  });

  return customer;
};
