'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('cars', 'insuranceId', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // Note: if there are existing nulls, this down migration might fail.
    await queryInterface.changeColumn('cars', 'insuranceId', {
      type: Sequelize.INTEGER,
      allowNull: false,
    });
  }
};
