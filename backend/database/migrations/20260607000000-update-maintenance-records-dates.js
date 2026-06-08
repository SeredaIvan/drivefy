'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('maintenance_records', 'dateStart', {
      type: Sequelize.DATE,
      allowNull: true, // Allow null initially to facilitate data migration
    });
    await queryInterface.addColumn('maintenance_records', 'dateEnd', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    // Migrate data from 'date' to 'dateStart' and 'dateEnd'
    await queryInterface.sequelize.query(
      'UPDATE maintenance_records SET "dateStart" = "date", "dateEnd" = "date"'
    );

    // Now set them to NOT NULL
    await queryInterface.changeColumn('maintenance_records', 'dateStart', {
      type: Sequelize.DATE,
      allowNull: false,
    });
    await queryInterface.changeColumn('maintenance_records', 'dateEnd', {
      type: Sequelize.DATE,
      allowNull: false,
    });

    await queryInterface.removeColumn('maintenance_records', 'date');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn('maintenance_records', 'date', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.sequelize.query(
      'UPDATE maintenance_records SET "date" = "dateStart"'
    );

    await queryInterface.changeColumn('maintenance_records', 'date', {
      type: Sequelize.DATE,
      allowNull: false,
    });

    await queryInterface.removeColumn('maintenance_records', 'dateStart');
    await queryInterface.removeColumn('maintenance_records', 'dateEnd');
  },
};
