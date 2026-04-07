'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    if (tables.includes('pickup_points')) {
      const existing = await queryInterface.sequelize.query(
        'SELECT id FROM pickup_points WHERE id = 1'
      );
      if (existing[0].length === 0) {
        await queryInterface.bulkInsert('pickup_points', [{
          id: 1,
          name: 'Main Office',
          address: 'Kyiv, Main St. 1',
          phone: '+380991112233',
          isSalon: true,
          createDate: new Date(),
          updatedDate: new Date()
        }]);
        
        // Reset sequence for PostgreSQL if needed
        await queryInterface.sequelize.query(
          "SELECT setval('pickup_points_id_seq', (SELECT MAX(id) FROM pickup_points))"
        );
      }
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('pickup_points', { id: 1 }, {});
  }
};
