'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();

    if (tables.includes('cars')) {
      const columns = await queryInterface.describeTable('cars');

      // Add missing columns
      if (!columns.licensePlate)
        await queryInterface.addColumn('cars', 'licensePlate', {
          type: Sequelize.STRING(20),
          allowNull: false,
          defaultValue: 'TEMP',
        });
      if (!columns.typeId)
        await queryInterface.addColumn('cars', 'typeId', {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 1,
        });
      if (!columns.pickupPointId)
        await queryInterface.addColumn('cars', 'pickupPointId', {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 1,
        });
      if (!columns.dailyPrice)
        await queryInterface.addColumn('cars', 'dailyPrice', {
          type: Sequelize.DECIMAL(10, 2),
          allowNull: false,
          defaultValue: 0,
        });

      // Remove obsolete columns
      if (columns.branchId) await queryInterface.removeColumn('cars', 'branchId');
    }
  },

  async down(queryInterface, Sequelize) {},
};
