'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Seed Cities
    const [existingCities] = await queryInterface.sequelize.query(
      "SELECT id FROM cities WHERE name = 'Kyiv' LIMIT 1",
    );
    if (existingCities.length === 0) {
      await queryInterface.bulkInsert('cities', [
        { name: 'Kyiv', createdAt: new Date(), updatedAt: new Date() },
        { name: 'Lviv', createdAt: new Date(), updatedAt: new Date() },
        { name: 'Odesa', createdAt: new Date(), updatedAt: new Date() },
      ]);
    }

    // 2. Seed Car Brands
    const [existingBrands] = await queryInterface.sequelize.query(
      "SELECT id FROM car_brands WHERE name = 'Toyota' LIMIT 1",
    );
    if (existingBrands.length === 0) {
      await queryInterface.bulkInsert('car_brands', [
        { name: 'Toyota', createdAt: new Date(), updatedAt: new Date() },
        { name: 'BMW', createdAt: new Date(), updatedAt: new Date() },
        { name: 'Mercedes-Benz', createdAt: new Date(), updatedAt: new Date() },
        { name: 'Volkswagen', createdAt: new Date(), updatedAt: new Date() },
      ]);
    }

    // 3. Seed Companies
    const [existingCompanies] = await queryInterface.sequelize.query(
      "SELECT id FROM companies WHERE name = 'Drivefy Global' LIMIT 1",
    );
    if (existingCompanies.length === 0) {
      await queryInterface.bulkInsert('companies', [
        {
          name: 'Drivefy Global',
          address: '123 Enterprise Dr',
          phone: '+1234567890',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('companies', null, {});
    await queryInterface.bulkDelete('car_brands', null, {});
    await queryInterface.bulkDelete('cities', null, {});
  },
};
