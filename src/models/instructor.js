const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class instructor extends Model {
    static associate(models) {
      instructor.belongsTo(models.user, {
        foreignKey: "user_uuid",
        targetKey: "uuid",
        as: "user",
      });
    }
  }

  instructor.init(
    {
      uuid: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
      },
      name: DataTypes.STRING,
      email: DataTypes.STRING,
      phone: DataTypes.STRING,
      address: DataTypes.TEXT,
      specialization: DataTypes.STRING,
      status: {
        type: DataTypes.ENUM("active", "pending", "expired", "suspended"),
        defaultValue: "pending",
      },
      user_uuid: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      pt_commission_percent: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      class_commission_percent: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      account_number: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "instructor",
      tableName: "instructors",
      underscored: true,
      paranoid: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return instructor;
};
