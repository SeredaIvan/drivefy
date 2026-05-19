'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const [[camry]] = await queryInterface.sequelize.query(
      'SELECT id, "brandId" FROM car_models WHERE name = \'Camry\' LIMIT 1',
    );
    const [[sedan]] = await queryInterface.sequelize.query(
      "SELECT id FROM car_types WHERE name = 'Sedan' LIMIT 1",
    );
    const [[point]] = await queryInterface.sequelize.query('SELECT id FROM pickup_points LIMIT 1');
    const [[company]] = await queryInterface.sequelize.query('SELECT id FROM companies LIMIT 1');

    if (camry && sedan && point && company) {
      const carId = '660e8400-e29b-41d4-a716-446655440001';

      const [existingCar] = await queryInterface.sequelize.query(
        `SELECT id FROM cars WHERE id = '${carId}'`,
      );
      if (existingCar.length === 0) {
        // Check if insurance exists
        const [[existingInsurance]] = await queryInterface.sequelize.query(
          "SELECT id FROM insurances WHERE policy_number = 'POL-999888777' LIMIT 1",
        );

        let insuranceId;
        if (!existingInsurance) {
          await queryInterface.bulkInsert('insurances', [
            {
              company_name: 'AXA Insurance',
              policy_number: 'POL-999888777',
              expiry_date: new Date('2027-12-31'),
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          ]);
          const [[newInsurance]] = await queryInterface.sequelize.query(
            "SELECT id FROM insurances WHERE policy_number = 'POL-999888777' LIMIT 1",
          );
          insuranceId = newInsurance.id;
        } else {
          insuranceId = existingInsurance.id;
        }

        await queryInterface.bulkInsert('cars', [
          {
            id: carId,
            brandId: camry.brandId,
            modelId: camry.id,
            companyId: company.id,
            insuranceId: insuranceId,
            year: 2023,
            licensePlate: 'BC7777CB',
            typeId: sedan.id,
            pickupPointId: point.id,
            dailyPrice: 2000.0,
            status: 'available',
            engineCapacity: 2.5,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ]);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('cars', null, {});
    await queryInterface.bulkDelete('insurances', null, {});
  },
};
