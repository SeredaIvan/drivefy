'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    
    if (tables.includes('clients')) {
      const [[clientUser]] = await queryInterface.sequelize.query(
        "SELECT id FROM users WHERE email = 'client@drivefy.com' LIMIT 1"
      );
      if (clientUser) {
        const [existing] = await queryInterface.sequelize.query(
          `SELECT id FROM clients WHERE email = 'client@drivefy.com' OR driver_license_number = 'ABC123456'`
        );
        if (existing.length === 0) {
          await queryInterface.bulkInsert('clients', [{
            first_name: 'John',
            last_name: 'Client',
            phone: '+380000000002',
            email: 'client@drivefy.com',
            driver_license_number: 'ABC123456',
            registration_date: new Date(),
            userId: clientUser.id,
            createdAt: new Date(),
            updatedAt: new Date()
          }]);
        }
      }
    }

    if (tables.includes('employees')) {
      const [[employeeUser]] = await queryInterface.sequelize.query(
        "SELECT id FROM users WHERE email = 'employee@drivefy.com' LIMIT 1"
      );
      if (employeeUser) {
        const [existing] = await queryInterface.sequelize.query(
          `SELECT id FROM employees WHERE "userId" = ${employeeUser.id}`
        );
        if (existing.length === 0) {
          await queryInterface.bulkInsert('employees', [{
            firstName: 'Jane',
            lastName: 'Employee',
            position: 'Manager',
            pickupPointId: 1,
            hireDate: new Date(),
            userId: employeeUser.id,
            createdAt: new Date(),
            updatedAt: new Date()
          }]);
        }
      }
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('employees', null, {});
    await queryInterface.bulkDelete('clients', null, {});
  }
};
