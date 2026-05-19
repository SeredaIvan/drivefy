'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable('cars');

    if (!columns.companyId) {
      await queryInterface.addColumn('cars', 'companyId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'companies',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    if (!columns.brandId) {
      await queryInterface.addColumn('cars', 'brandId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'car_brands',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    if (!columns.modelId) {
      await queryInterface.addColumn('cars', 'modelId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'car_models',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    if (!columns.insuranceId) {
      await queryInterface.addColumn('cars', 'insuranceId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'insurances',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    // Add engineCapacity and viewsCount if they don't exist
    if (!columns.engineCapacity) {
      await queryInterface.addColumn('cars', 'engineCapacity', {
        type: Sequelize.DECIMAL(3, 1),
        allowNull: true,
      });
    }

    if (!columns.viewsCount) {
      await queryInterface.addColumn('cars', 'viewsCount', {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: 0,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('cars', 'companyId');
    await queryInterface.removeColumn('cars', 'brandId');
    await queryInterface.removeColumn('cars', 'modelId');
    await queryInterface.removeColumn('cars', 'insuranceId');
    await queryInterface.removeColumn('cars', 'engineCapacity');
    await queryInterface.removeColumn('cars', 'viewsCount');
  },
};
