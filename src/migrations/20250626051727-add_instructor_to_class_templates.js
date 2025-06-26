// migration
'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('class_templates', 'instructor_uuid', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'instructors',
        key: 'uuid'
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT'
    });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('class_templates', 'instructor_uuid');
  }
};
