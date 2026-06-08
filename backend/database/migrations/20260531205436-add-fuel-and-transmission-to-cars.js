'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('cars', 'fuelType', {
      type: Sequelize.ENUM('petrol', 'diesel', 'electric', 'hybrid', 'gas'),
      allowNull: false,
      defaultValue: 'petrol'
    });
    
    await queryInterface.addColumn('cars', 'transmissionType', {
      type: Sequelize.ENUM('manual', 'automatic'),
      allowNull: false,
      defaultValue: 'automatic'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('cars', 'fuelType');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_cars_fuelType";');
    
    await queryInterface.removeColumn('cars', 'transmissionType');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_cars_transmissionType";');
  }
};
