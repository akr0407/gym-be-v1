"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class class_template extends Model {
    static associate(models) {
      class_template.hasMany(models.class_package, {
        foreignKey: "class_template_id",
        as: "packages",
      });
      class_template.hasMany(models.class_session, {
        foreignKey: "class_template_id",
        as: "sessions",
      });
      class_template.belongsTo(models.instructor, {
        foreignKey: "instructor_uuid",
        as: "instructor",
      });
    }
  }

  class_template.init(
    {
      name: DataTypes.STRING,
      description: DataTypes.TEXT,
      only_for_member: DataTypes.BOOLEAN,
      instructor_uuid: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "class_template",
      tableName: "class_templates",
      underscored: true,
      paranoid: true,
    }
  );

  return class_template;
};
