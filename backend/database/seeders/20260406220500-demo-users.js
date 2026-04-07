'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    if (tables.includes('users')) {
      const password = '$2b$10$EpjVI9ZtN9sjUXCw6M4.5e15Vp9zYk3t5v5E/7gZ9/eY6W8vY9K9.'; // password123
      
      const usersData = [
        { name: 'Admin', surname: 'User', email: 'admin@drivefy.com', phone: '+380000000001', password, role: 'owner' },
        { name: 'John', surname: 'Client', email: 'client@drivefy.com', phone: '+380000000002', password, role: 'client' },
        { name: 'Jane', surname: 'Employee', email: 'employee@drivefy.com', phone: '+380000000003', password, role: 'employee' }
      ];

      for (const userData of usersData) {
        const [existing] = await queryInterface.sequelize.query(
          `SELECT id FROM users WHERE email = '${userData.email}'`
        );
        if (existing.length === 0) {
          await queryInterface.bulkInsert('users', [{
            ...userData,
            createDate: new Date(),
            updatedDate: new Date()
          }]);
        }
      }
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', {
      email: ['admin@drivefy.com', 'client@drivefy.com', 'employee@drivefy.com']
    }, {});
  }
};
