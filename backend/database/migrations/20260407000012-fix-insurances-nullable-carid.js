'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable('insurances');
    if (columns.carId) {
      await queryInterface.changeColumn('insurances', 'carId', {
        type: Sequelize.UUID,
        allowNull: true,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('insurances', 'carId', {
      type: Sequelize.UUID,
      allowNull: false,
    });
  },
};
