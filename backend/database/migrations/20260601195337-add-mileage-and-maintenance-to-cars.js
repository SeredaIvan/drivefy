'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('cars', 'mileage', {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: 0,
    });
    await queryInterface.addColumn('cars', 'next_maintenance_mileage', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('cars', 'next_maintenance_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('cars', 'mileage');
    await queryInterface.removeColumn('cars', 'next_maintenance_mileage');
    await queryInterface.removeColumn('cars', 'next_maintenance_date');
  }
};
