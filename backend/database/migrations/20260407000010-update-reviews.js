'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable('reviews');

    if (columns.clientId) {
      await queryInterface.renameColumn('reviews', 'clientId', 'createdBy');
    }

    if (!columns.rentalId) {
      await queryInterface.addColumn('reviews', 'rentalId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'rentals',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    // CreatedBy should point to users eventually, but currently it points to clients.
    // If I rename it, I should update the reference later when I drop clients.
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('reviews', 'rentalId');
    const columns = await queryInterface.describeTable('reviews');
    if (columns.createdBy) {
      await queryInterface.renameColumn('reviews', 'createdBy', 'clientId');
    }
  },
};
