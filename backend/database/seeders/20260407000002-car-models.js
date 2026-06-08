'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const [[toyota]] = await queryInterface.sequelize.query(
      "SELECT id FROM car_brands WHERE name = 'Toyota' LIMIT 1",
    );
    const [[bmw]] = await queryInterface.sequelize.query(
      "SELECT id FROM car_brands WHERE name = 'BMW' LIMIT 1",
    );

    if (toyota) {
      await queryInterface.bulkInsert('car_models', [
        { name: 'Camry', brandId: toyota.id, createdAt: new Date(), updatedAt: new Date() },
        { name: 'Corolla', brandId: toyota.id, createdAt: new Date(), updatedAt: new Date() },
        { name: 'Rav4', brandId: toyota.id, createdAt: new Date(), updatedAt: new Date() },
      ]);
    }
    if (bmw) {
      await queryInterface.bulkInsert('car_models', [
        { name: 'X5', brandId: bmw.id, createdAt: new Date(), updatedAt: new Date() },
        { name: '3 Series', brandId: bmw.id, createdAt: new Date(), updatedAt: new Date() },
      ]);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('car_models', null, {});
  },
};
