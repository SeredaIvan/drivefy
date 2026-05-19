'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable('fines');

    if (columns.rentId) {
      await queryInterface.renameColumn('fines', 'rentId', 'rentalId');
    }

    if (columns.rentId) {
      await queryInterface.changeColumn('fines', 'rentalId', {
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
    const columns = await queryInterface.describeTable('fines');
    if (columns.rentalId) {
      await queryInterface.renameColumn('fines', 'rentalId', 'rentId');
    }
  },
};
