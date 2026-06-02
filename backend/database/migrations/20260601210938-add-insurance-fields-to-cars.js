'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('cars', 'insurance_company_name', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await queryInterface.addColumn('cars', 'insurance_policy_number', {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await queryInterface.addColumn('cars', 'insurance_expiry_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('cars', 'insurance_company_name');
    await queryInterface.removeColumn('cars', 'insurance_policy_number');
    await queryInterface.removeColumn('cars', 'insurance_expiry_date');
  }
};
