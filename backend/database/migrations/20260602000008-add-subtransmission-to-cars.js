'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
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

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('cars', 'subTransmissionTypeId');
  },
};
