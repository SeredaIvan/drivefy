'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // TEXT: a QR code stored as a base64 data URL can exceed the STRING limit.
    await queryInterface.addColumn('rentals', 'qr_code', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('rentals', 'qr_code');
  },
};
