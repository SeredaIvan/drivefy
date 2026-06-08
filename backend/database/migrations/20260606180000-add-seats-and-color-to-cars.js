'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('cars', 'seatsCount', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 5,
    });
    
    await queryInterface.addColumn('cars', 'color', {
      type: Sequelize.STRING(50),
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('cars', 'seatsCount');
    await queryInterface.removeColumn('cars', 'color');
  },
};
