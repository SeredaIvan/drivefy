'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('cities');
    if (!tableInfo.viewsCount) {
      await queryInterface.addColumn('cities', 'viewsCount', {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('cities');
    if (tableInfo.viewsCount) {
      await queryInterface.removeColumn('cities', 'viewsCount');
    }
  },
};
