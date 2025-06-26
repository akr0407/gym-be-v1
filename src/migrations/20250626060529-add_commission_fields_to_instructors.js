'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('instructors', 'pt_commission_percent', {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    });

    await queryInterface.addColumn('instructors', 'class_commission_percent', {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    });

    await queryInterface.addColumn('instructors', 'account_number', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('instructors', 'pt_commission_percent');
    await queryInterface.removeColumn('instructors', 'class_commission_percent');
    await queryInterface.removeColumn('instructors', 'account_number');
  }
};
