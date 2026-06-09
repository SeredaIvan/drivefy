'use strict';

// NOTE: `currency` and `status` already exist on `payments`
// (added in 20260602000001-add-liqpay-preparation-to-payments.js),
// so they are intentionally NOT re-added here.
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // A payment intent is created before the rental exists (rental is created
    // by the webhook on success), so rentalId must be nullable.
    await queryInterface.changeColumn('payments', 'rentalId', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addColumn('payments', 'userId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    await queryInterface.addColumn('payments', 'user_payment_method_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'user_payment_methods', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    await queryInterface.addColumn('payments', 'stripe_payment_intent_id', {
      type: Sequelize.STRING,
      allowNull: true,
      unique: true,
    });

    await queryInterface.addColumn('payments', 'stripe_charge_id', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('payments', 'subtotal_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('payments', 'commission_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('payments', 'total_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn('payments', 'paid_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('payments', 'paid_at');
    await queryInterface.removeColumn('payments', 'total_amount');
    await queryInterface.removeColumn('payments', 'commission_amount');
    await queryInterface.removeColumn('payments', 'subtotal_amount');
    await queryInterface.removeColumn('payments', 'stripe_charge_id');
    await queryInterface.removeColumn('payments', 'stripe_payment_intent_id');
    await queryInterface.removeColumn('payments', 'user_payment_method_id');
    await queryInterface.removeColumn('payments', 'userId');

    await queryInterface.changeColumn('payments', 'rentalId', {
      type: Sequelize.INTEGER,
      allowNull: false,
    });
  },
};
