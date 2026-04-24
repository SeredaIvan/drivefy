'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    if (tables.includes('cars')) {
      const columns = await queryInterface.describeTable('cars');
      if (columns.branchId) await queryInterface.removeColumn('cars', 'branchId');
      if (columns.salonId) await queryInterface.removeColumn('cars', 'salonId');
    }
  },

  async down(queryInterface, Sequelize) {
  }
};
