'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable('payments');

    if (columns.rentId) {
      await queryInterface.renameColumn('payments', 'rentId', 'rentalId');
    }

    if (!columns.pickupPointId) {
      await queryInterface.addColumn('payments', 'pickupPointId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'pickup_points',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    // Re-add reference to rentalId if it was renamed
    if (columns.rentId) {
      await queryInterface.changeColumn('payments', 'rentalId', {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'rentals',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      });
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('payments', 'pickupPointId');
    const columns = await queryInterface.describeTable('payments');
    if (columns.rentalId) {
      await queryInterface.renameColumn('payments', 'rentalId', 'rentId');
    }
  },
};
