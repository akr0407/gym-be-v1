const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class transaction_item extends Model {
    static associate(models) {
      transaction_item.belongsTo(models.transaction, {
        foreignKey: "transaction_uuid",
        as: "transaction",
      });
    }
  }

  transaction_item.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      transaction_uuid: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      item_type: {
        type: DataTypes.ENUM("product", "membership"),
        allowNull: false,
      },
      item_uuid: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      price: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      subtotal: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      custom_meta: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      note: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      class_package_id: {
        type: DataTypes.STRING,
      },
      class_template_id: {
        type: DataTypes.STRING,
      },
      class_template_name: {
        type: DataTypes.STRING,
      },
      membership_type_id: {
        type: DataTypes.STRING,
      },
      membership_type_name: {
        type: DataTypes.STRING,
      },
      instructor_uuid: {
        type: DataTypes.STRING,
      },
      instructor_name: {
        type: DataTypes.STRING,
      },
      order_type: {
        type: DataTypes.ENUM('dine-in', 'take-away'),
        allowNull: true,
      },
      table_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "transaction_item",
      tableName: "transaction_items",
      underscored: true,
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return transaction_item;
};
