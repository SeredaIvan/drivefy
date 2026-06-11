'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();

    // Fresh database: neither 'user' nor 'users' exists yet. The users table
    // is created later by 20260406210000-initial-schema with all these columns.
    if (!tables.includes('user') && !tables.includes('users')) {
      return;
    }


    if (tables.includes('user') && !tables.includes('users')) {
      await queryInterface.renameTable('user', 'users');
    }

    const columns = await queryInterface.describeTable('users');

    if (!columns.name) {
      await queryInterface.addColumn('users', 'name', {
        type: Sequelize.STRING(255),
        allowNull: false,
        defaultValue: '',
      });
    }

    if (!columns.surname) {
      await queryInterface.addColumn('users', 'surname', {
        type: Sequelize.STRING(255),
        allowNull: false,
        defaultValue: '',
      });
    }

    if (!columns.phone) {
      await queryInterface.addColumn('users', 'phone', {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: '',
      });
    }

    if (!columns.role) {
      await queryInterface.addColumn('users', 'role', {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: 'ROLE_USER',
      });
    }

    if (!columns.salonId) {
      await queryInterface.addColumn('users', 'salonId', {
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

    if (!columns.driver_licence_number) {
      await queryInterface.addColumn('users', 'driver_licence_number', {
        type: Sequelize.STRING(100),
        allowNull: true,
      });
    }

    if (!columns.createDate) {
      await queryInterface.addColumn('users', 'createDate', {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      });
    }

    if (!columns.updatedDate) {
      await queryInterface.addColumn('users', 'updatedDate', {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      });
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'name');
    await queryInterface.removeColumn('users', 'surname');
    await queryInterface.removeColumn('users', 'phone');
    await queryInterface.removeColumn('users', 'role');
    await queryInterface.removeColumn('users', 'salonId');
    await queryInterface.removeColumn('users', 'driver_licence_number');
    await queryInterface.removeColumn('users', 'createDate');
    await queryInterface.removeColumn('users', 'updatedDate');

    // Optional: Rename back if needed, but usually down should revert what up did.
    // Given the prompt asks to remove columns, I'll stop here.
    // If you want to rename back to 'user':
    // await queryInterface.renameTable('users', 'user');
  },
};
