'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    if (tables.includes('rents') && !tables.includes('rentals')) {
      await queryInterface.renameTable('rents', 'rentals');
    }
  },

  async down(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    if (tables.includes('rentals') && !tables.includes('rents')) {
      await queryInterface.renameTable('rentals', 'rents');
    }
  },
};
