'use strict';
const bcrypt = require('bcrypt');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    const [[point]] = await queryInterface.sequelize.query('SELECT id FROM pickup_points LIMIT 1');

    const [existing] = await queryInterface.sequelize.query(
      "SELECT id FROM users WHERE email = 'admin@drivefy.com' LIMIT 1",
    );

    if (existing.length === 0) {
      await queryInterface.bulkInsert('users', [
        {
          name: 'Admin',
          surname: 'Drivefy',
          email: 'admin@drivefy.com',
          phone: '+380000000001',
          password: hashedPassword,
          role: 'owner',
          createDate: new Date(),
          updatedDate: new Date(),
        },
        {
          name: 'Jane',
          surname: 'Employee',
          email: 'employee@drivefy.com',
          phone: '+380000000002',
          password: hashedPassword,
          role: 'employee',
          salonId: point ? point.id : null,
          createDate: new Date(),
          updatedDate: new Date(),
        },
        {
          name: 'John',
          surname: 'Client',
          email: 'client@drivefy.com',
          phone: '+380000000003',
          password: hashedPassword,
          role: 'client',
          driver_licence_number: 'ABC123456',
          createDate: new Date(),
          updatedDate: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  },
};
