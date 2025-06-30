const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class memberships extends Model {
    static associate(models) {
      memberships.belongsTo(models.member, {
        foreignKey: 'member_uuid',
        as: 'member'
      });
      memberships.belongsTo(models.membership_type, {
        foreignKey: 'membership_type_uuid',
        as: 'type'
      });
      memberships.belongsTo(models.transaction, {
        foreignKey: 'transaction_uuid',
        as: 'transaction'
      });
    }
  }

  memberships.init({
    uuid: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    member_uuid: {
      type: DataTypes.UUID,
      allowNull: false
    },
    membership_type_uuid: {
      type: DataTypes.UUID,
      allowNull: false
    },
    transaction_uuid: {
      type: DataTypes.UUID,
      allowNull: true
    },
    start_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    end_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('active', 'expired', 'upcoming', 'cancelled'),
      allowNull: false,
      defaultValue: 'active'
    },
  }, {
    sequelize,
    modelName: 'memberships',
    tableName: 'memberships',
    underscored: true,
    paranoid: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at'
  });

  return memberships;
};
