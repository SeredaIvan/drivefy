'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const [existing] = await queryInterface.sequelize.query(
      "SELECT id FROM car_types WHERE name = 'Sedan'",
    );
    if (existing.length === 0) {
      await queryInterface.bulkInsert('car_types', [
        { name: 'Sedan', createdAt: new Date(), updatedAt: new Date() },
        { name: 'SUV', createdAt: new Date(), updatedAt: new Date() },
        { name: 'Coupe', createdAt: new Date(), updatedAt: new Date() },
        { name: 'Convertible', createdAt: new Date(), updatedAt: new Date() },
        { name: 'Van', createdAt: new Date(), updatedAt: new Date() },
      ]);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('car_types', null, {});
  },
};
