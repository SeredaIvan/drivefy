'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable('cars');

    // 1. Add new columns if they don't exist
    if (!tableInfo.fuelTypeId) {
      await queryInterface.addColumn('cars', 'fuelTypeId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'fuel_types',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    if (!tableInfo.transmissionTypeId) {
      await queryInterface.addColumn('cars', 'transmissionTypeId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'transmission_types',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    // 2. Data mapping (safe to repeat)
    await queryInterface.sequelize.query(`UPDATE cars SET "fuelTypeId" = 1 WHERE "fuelType" = 'petrol'`);
    await queryInterface.sequelize.query(`UPDATE cars SET "fuelTypeId" = 2 WHERE "fuelType" = 'diesel'`);
    await queryInterface.sequelize.query(`UPDATE cars SET "fuelTypeId" = 3 WHERE "fuelType" = 'electric'`);
    await queryInterface.sequelize.query(`UPDATE cars SET "fuelTypeId" = 4 WHERE "fuelType" = 'hybrid'`);
    await queryInterface.sequelize.query(`UPDATE cars SET "fuelTypeId" = 5 WHERE "fuelType" = 'gas'`);

    await queryInterface.sequelize.query(`UPDATE cars SET "transmissionTypeId" = 1 WHERE "transmissionType" = 'manual'`);
    await queryInterface.sequelize.query(`UPDATE cars SET "transmissionTypeId" = 2 WHERE "transmissionType" = 'automatic'`);
    await queryInterface.sequelize.query(`UPDATE cars SET "transmissionTypeId" = 5 WHERE "transmissionType" = 'cvt'`);

    // 3. Remove old columns if they exist
    if (tableInfo.fuelType) {
      await queryInterface.removeColumn('cars', 'fuelType');
    }
    if (tableInfo.transmissionType) {
      await queryInterface.removeColumn('cars', 'transmissionType');
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Reverse logic if needed (re-add enums)
    // For simplicity, we just add the columns back as strings
    await queryInterface.addColumn('cars', 'fuelType', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('cars', 'transmissionType', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.removeColumn('cars', 'fuelTypeId');
    await queryInterface.removeColumn('cars', 'transmissionTypeId');
  },
};
