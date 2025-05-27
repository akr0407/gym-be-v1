const { Model, DataTypes } = require('sequelize')

module.exports = (sequelize) => {
  class member extends Model {
    static associate(models) {
      member.belongsTo(models.user, { foreignKey: 'user_uuid', targetKey: 'uuid', as: 'user' })
    }
  }

  member.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
    },
    name: DataTypes.STRING,
    gender: DataTypes.ENUM('male', 'female'),
    phone: DataTypes.STRING,
    email: DataTypes.STRING,
    birth_date: DataTypes.DATEONLY,
    address: DataTypes.TEXT,
    status: {
      type: DataTypes.ENUM('active', 'pending', 'expired', 'suspended'),
      defaultValue: 'pending',
    },
    user_uuid: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  }, {
    sequelize,
    modelName: 'member',
    tableName: 'members',
    underscored: true,
    paranoid: true,
  })

  return member
}
