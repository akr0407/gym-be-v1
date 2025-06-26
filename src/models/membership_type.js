const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class membership_type extends Model {
    static associate(models) {
      // belum ada relasi, nanti bisa ditambah ke memberships
    }
  }

  membership_type.init(
    {
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      packet: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      packet_type: {
        type: DataTypes.ENUM("daily", "weekly", "monthly", "yearly"),
        allowNull: false,
      },
      price: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      duration: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      visit_limit: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM("active", "inactive"),
        allowNull: false,
        defaultValue: "active",
      },
      desc: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      is_instructor_included: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: "membership_type",
      tableName: "membership_types",
      underscored: true,
      paranoid: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return membership_type;
};
