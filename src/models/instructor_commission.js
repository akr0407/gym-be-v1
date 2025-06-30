const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class instructor_commission extends Model {
    static associate(models) {
      instructor_commission.belongsTo(models.instructor, {
        foreignKey: "instructor_uuid",
        as: "instructor",
      });
      instructor_commission.belongsTo(models.transaction, {
        foreignKey: "transaction_uuid",
        as: "transaction",
      });
    }
  }

  instructor_commission.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      instructor_uuid: {
        type: DataTypes.CHAR(36),
        allowNull: false,
      },
      transaction_uuid: {
        type: DataTypes.CHAR(36),
        allowNull: false,
      },
      item_type: {
        type: DataTypes.ENUM("class", "membership"),
        allowNull: false,
      },
      item_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      percentage: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      amount: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("pending", "approved", "rejected", "cancelled"),
        allowNull: false,
        defaultValue: "pending",
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "instructor_commission",
      tableName: "instructor_commissions",
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  return instructor_commission;
};
