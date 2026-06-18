'use strict';

// Manual-payout details: the company stores the card it wants the rental
// subtotal paid out to. The platform collects the full amount and settles with
// the company off-platform (no Stripe Connect / money movement here).
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('companies', 'payout_card_number', {
      type: Sequelize.STRING(32),
      allowNull: true,
    });

    await queryInterface.addColumn('companies', 'payout_card_holder', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('companies', 'payout_card_holder');
    await queryInterface.removeColumn('companies', 'payout_card_number');
  },
};
