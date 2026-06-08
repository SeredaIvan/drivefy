'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. Remove subTransmissionTypeId from cars
    const carTable = await queryInterface.describeTable('cars');
    if (carTable.subTransmissionTypeId) {
      await queryInterface.removeColumn('cars', 'subTransmissionTypeId');
    }

    // 2. Remove parentId from transmission_types
    const transTable = await queryInterface.describeTable('transmission_types');
    if (transTable.parentId) {
      await queryInterface.removeColumn('transmission_types', 'parentId');
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Reverse operation
    await queryInterface.addColumn('transmission_types', 'parentId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'transmission_types',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    await queryInterface.addColumn('cars', 'subTransmissionTypeId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'transmission_types',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
  },
};
