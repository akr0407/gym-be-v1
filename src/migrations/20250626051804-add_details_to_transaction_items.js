// migration
'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('transaction_items', 'membership_type_id', {
      type: Sequelize.UUID
    });
    await queryInterface.addColumn('transaction_items', 'class_package_id', {
      type: Sequelize.UUID
    });
    await queryInterface.addColumn('transaction_items', 'class_template_id', {
      type: Sequelize.UUID
    });
    await queryInterface.addColumn('transaction_items', 'class_template_name', {
      type: Sequelize.STRING
    });
    await queryInterface.addColumn('transaction_items', 'membership_type_name', {
      type: Sequelize.STRING
    });
    await queryInterface.addColumn('transaction_items', 'instructor_uuid', {
      type: Sequelize.UUID
    });
    await queryInterface.addColumn('transaction_items', 'instructor_name', {
      type: Sequelize.STRING
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('transaction_items', 'item_type');
    await queryInterface.removeColumn('transaction_items', 'membership_type_id');
    await queryInterface.removeColumn('transaction_items', 'class_package_id');
    await queryInterface.removeColumn('transaction_items', 'class_template_id');
    await queryInterface.removeColumn('transaction_items', 'class_template_name');
    await queryInterface.removeColumn('transaction_items', 'membership_type_name');
    await queryInterface.removeColumn('transaction_items', 'instructor_uuid');
    await queryInterface.removeColumn('transaction_items', 'instructor_name');
  }
};
