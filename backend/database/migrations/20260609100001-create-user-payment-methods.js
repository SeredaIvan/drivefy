'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('user_payment_methods', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      stripeCustomerId: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      stripePaymentMethodId: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      brand: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      last4: {
        type: Sequelize.STRING(4),
        allowNull: false,
      },
      expMonth: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      expYear: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      isDefault: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('now'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('now'),
      },
    });

    await queryInterface.addIndex('user_payment_methods', ['userId']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('user_payment_methods');
  },
};
