'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('rentals', 'needs_confirmation', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await queryInterface.addColumn('rentals', 'is_confirmed', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await queryInterface.addColumn('rentals', 'issued_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('rentals', 'returned_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('rentals', 'returned_at');
    await queryInterface.removeColumn('rentals', 'issued_at');
    await queryInterface.removeColumn('rentals', 'is_confirmed');
    await queryInterface.removeColumn('rentals', 'needs_confirmation');
  },
};
