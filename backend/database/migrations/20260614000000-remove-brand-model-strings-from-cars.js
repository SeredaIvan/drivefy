'use strict';

module.exports = {
  async up(queryInterface) {
    const cols = await queryInterface.describeTable('cars');
    if (cols.brand) await queryInterface.removeColumn('cars', 'brand');
    if (cols.model) await queryInterface.removeColumn('cars', 'model');
  },

  async down(queryInterface, Sequelize) {
    const cols = await queryInterface.describeTable('cars');
    if (!cols.brand)
      await queryInterface.addColumn('cars', 'brand', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
    if (!cols.model)
      await queryInterface.addColumn('cars', 'model', {
        type: Sequelize.STRING(255),
        allowNull: true,
      });
  },
};
