'use strict';

// Extend manual-payout details so a company can choose card OR IBAN.
// `payout_card_number` / `payout_card_holder` already exist; add the method
// discriminator and the IBAN value.
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('companies', 'payout_method', {
      type: Sequelize.STRING(8), // 'card' | 'iban'
      allowNull: true,
    });

    await queryInterface.addColumn('companies', 'payout_iban', {
      type: Sequelize.STRING(34), // ISO 13616 max length
      allowNull: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('companies', 'payout_iban');
    await queryInterface.removeColumn('companies', 'payout_method');
  },
};
