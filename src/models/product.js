'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, Sequelize) => {
  class product extends Model {
    static associate(models) {
      // Tambah relasi jika ada
    }
  }

  product.init({
    uuid: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false
    },
    category: Sequelize.STRING,
    price: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    status: {
      type: Sequelize.ENUM('active', 'inactive'),
      defaultValue: 'active'
    },
    is_stockable: {
      type: Sequelize.BOOLEAN,
      defaultValue: false
    },
    stock: {
      type: Sequelize.INTEGER,
      defaultValue: 0
    },
    desc: Sequelize.TEXT,
    is_customized: {
      type: Sequelize.BOOLEAN,
      defaultValue: false
    },
    custom_options: {
      type: Sequelize.JSON,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'product',
    tableName: 'products',
    underscored: true,
    paranoid: true
  });

  return product;
};
