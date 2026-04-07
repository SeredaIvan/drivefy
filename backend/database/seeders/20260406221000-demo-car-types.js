'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    if (tables.includes('car_types')) {
      const existing = await queryInterface.sequelize.query(
        'SELECT id FROM car_types WHERE name = \'Sedan\''
      );
      if (existing[0].length === 0) {
        await queryInterface.bulkInsert('car_types', [
          { name: 'Sedan', createdAt: new Date(), updatedAt: new Date() },
          { name: 'SUV', createdAt: new Date(), updatedAt: new Date() },
          { name: 'Coupe', createdAt: new Date(), updatedAt: new Date() },
          { name: 'Convertible', createdAt: new Date(), updatedAt: new Date() },
          { name: 'Van', createdAt: new Date(), updatedAt: new Date() }
        ]);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('car_types', null, {});
  }
};
