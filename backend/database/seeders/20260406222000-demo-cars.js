'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const carId = '550e8400-e29b-41d4-a716-446655440000';

    if (tables.includes('cars')) {
      const existing = await queryInterface.sequelize.query(
        `SELECT id FROM cars WHERE id = '${carId}'`
      );
      if (existing[0].length === 0) {
        const [[carType]] = await queryInterface.sequelize.query(
          "SELECT id FROM car_types WHERE name = 'Sedan' LIMIT 1"
        );
        const [[pickupPoint]] = await queryInterface.sequelize.query(
          "SELECT id FROM pickup_points LIMIT 1"
        );

        if (carType && pickupPoint) {
          await queryInterface.bulkInsert('cars', [
            {
              id: carId,
              brand: 'Toyota',
              model: 'Camry',
              year: 2022,
              licensePlate: 'AA1234BB',
              typeId: carType.id,
              pickupPointId: pickupPoint.id,
              dailyPrice: 1500.00,
              status: 'available',
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ]);
        }
      }
    }

    if (tables.includes('insurances')) {
      const existing = await queryInterface.sequelize.query(
        `SELECT id FROM insurances WHERE "carId" = '${carId}'`
      );
      if (existing[0].length === 0) {
        await queryInterface.bulkInsert('insurances', [
          {
            carId: carId,
            company_name: 'PZU Ukraine',
            policy_number: 'POL-123456789',
            expiry_date: new Date('2027-01-01'),
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ]);
      }
    }

    if (tables.includes('maintenance_records')) {
      const existing = await queryInterface.sequelize.query(
        `SELECT id FROM maintenance_records WHERE "carId" = '${carId}'`
      );
      if (existing[0].length === 0) {
        await queryInterface.bulkInsert('maintenance_records', [
          {
            carId: carId,
            date: new Date(),
            description: 'Oil change and filters replacement',
            cost: 2500.00,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ]);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('maintenance_records', null, {});
    await queryInterface.bulkDelete('insurances', null, {});
    await queryInterface.bulkDelete('cars', null, {});
  }
};
