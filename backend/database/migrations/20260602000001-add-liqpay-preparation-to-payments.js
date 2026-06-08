'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('payments', 'currency', {
      type: Sequelize.STRING(3),
      defaultValue: 'UAH',
      allowNull: false,
    });

    await queryInterface.addColumn('payments', 'externalId', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('payments', 'orderId', {
      type: Sequelize.STRING,
      allowNull: true,
      unique: true,
    });

    await queryInterface.addColumn('payments', 'status', {
      type: Sequelize.STRING,
      defaultValue: 'pending',
      allowNull: false,
    });

    await queryInterface.addColumn('payments', 'paymentDetails', {
      type: Sequelize.JSONB,
      allowNull: true,
    });

    await queryInterface.addColumn('payments', 'description', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('payments', 'currency');
    await queryInterface.removeColumn('payments', 'externalId');
    await queryInterface.removeColumn('payments', 'orderId');
    await queryInterface.removeColumn('payments', 'status');
    await queryInterface.removeColumn('payments', 'paymentDetails');
    await queryInterface.removeColumn('payments', 'description');
  },
};
