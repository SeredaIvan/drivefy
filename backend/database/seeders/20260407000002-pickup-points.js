'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const [[kyiv]] = await queryInterface.sequelize.query(
      "SELECT id FROM cities WHERE name = 'Kyiv' LIMIT 1",
    );
    const [[company]] = await queryInterface.sequelize.query('SELECT id FROM companies LIMIT 1');

    if (kyiv && company) {
      await queryInterface.bulkInsert('pickup_points', [
        {
          name: 'Main Salon',
          address: 'Khreshchatyk St, 1',
          phone: '+380000000001',
          isSalon: true,
          cityId: kyiv.id,
          companyId: company.id,
          viewsCount: 0,
          createDate: new Date(),
          updatedDate: new Date(),
        },
      ]);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('pickup_points', null, {});
  },
};
