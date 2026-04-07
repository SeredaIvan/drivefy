'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const carId = '550e8400-e29b-41d4-a716-446655440000';

    if (tables.includes('rents')) {
      const [[client]] = await queryInterface.sequelize.query(
        "SELECT id FROM clients WHERE email = 'client@drivefy.com' LIMIT 1"
      );
      const [[employee]] = await queryInterface.sequelize.query(
        "SELECT id FROM employees WHERE position = 'Manager' LIMIT 1"
      );

      if (client && employee) {
        const [existing] = await queryInterface.sequelize.query(
          `SELECT id FROM rents WHERE "clientId" = ${client.id} AND "carId" = '${carId}'`
        );
        if (existing.length === 0) {
          await queryInterface.bulkInsert('rents', [
            {
              clientId: client.id,
              carId: carId,
              employeeId: employee.id,
              start_date: new Date(),
              end_date: new Date(Date.now() + 86400000 * 3),
              total_amount: 4500.00,
              status: 'completed',
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ]);
        }
      }
    }

    if (tables.includes('payments')) {
      const [[rent]] = await queryInterface.sequelize.query(
        'SELECT id FROM rents LIMIT 1'
      );
      if (rent) {
        const [existing] = await queryInterface.sequelize.query(
          `SELECT id FROM payments WHERE "rentId" = ${rent.id}`
        );
        if (existing.length === 0) {
          await queryInterface.bulkInsert('payments', [
            {
              rentId: rent.id,
              payment_date: new Date(),
              amount: 4500.00,
              method: 'card',
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ]);
        }
      }
    }

    if (tables.includes('fines')) {
      const [[rent]] = await queryInterface.sequelize.query(
        'SELECT id FROM rents LIMIT 1'
      );
      if (rent) {
        const [existing] = await queryInterface.sequelize.query(
          `SELECT id FROM fines WHERE "rentId" = ${rent.id}`
        );
        if (existing.length === 0) {
          await queryInterface.bulkInsert('fines', [
            {
              rentId: rent.id,
              description: 'Slightly dirty interior',
              amount: 200.00,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ]);
        }
      }
    }

    if (tables.includes('reviews')) {
      const [[client]] = await queryInterface.sequelize.query(
        "SELECT id FROM clients WHERE email = 'client@drivefy.com' LIMIT 1"
      );
      if (client) {
        const [existing] = await queryInterface.sequelize.query(
          `SELECT id FROM reviews WHERE "clientId" = ${client.id} AND "carId" = '${carId}'`
        );
        if (existing.length === 0) {
          await queryInterface.bulkInsert('reviews', [
            {
              clientId: client.id,
              carId: carId,
              rating: 5,
              comment: 'Excellent car, very clean and comfortable!',
              date: new Date(),
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ]);
        }
      }
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('reviews', null, {});
    await queryInterface.bulkDelete('fines', null, {});
    await queryInterface.bulkDelete('payments', null, {});
    await queryInterface.bulkDelete('rents', null, {});
  }
};
