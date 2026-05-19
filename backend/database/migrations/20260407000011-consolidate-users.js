'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();

    // 1. Migrate driver_licence_number from clients to users
    if (tables.includes('clients')) {
      await queryInterface.sequelize.query(`
        UPDATE users
        SET driver_licence_number = clients.driver_license_number
        FROM clients
        WHERE users.id = clients."userId"
      `);
    }

    // 2. Migrate salonId from employees to users
    if (tables.includes('employees')) {
      await queryInterface.sequelize.query(`
        UPDATE users
        SET "salonId" = employees."pickupPointId",
            role = 'employee'
        FROM employees
        WHERE users.id = employees."userId"
      `);
    }

    // 3. Update rentals table to point to users.id
    if (tables.includes('rentals') && tables.includes('clients')) {
      // First, update the values
      await queryInterface.sequelize.query(`
        UPDATE rentals
        SET "clientId" = clients."userId"
        FROM clients
        WHERE rentals."clientId" = clients.id
      `);

      // Update foreign key
      await queryInterface.removeConstraint('rentals', 'rents_clientId_fkey').catch(() => {});
      await queryInterface.changeColumn('rentals', 'clientId', {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      });
    }

    if (tables.includes('rentals') && tables.includes('employees')) {
      // Update employeeId values
      await queryInterface.sequelize.query(`
        UPDATE rentals
        SET "employeeId" = employees."userId"
        FROM employees
        WHERE rentals."employeeId" = employees.id
      `);

      // Update foreign key
      await queryInterface.removeConstraint('rentals', 'rents_employeeId_fkey').catch(() => {});
      await queryInterface.changeColumn('rentals', 'employeeId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      });
    }

    // 4. Update reviews table to point to users.id
    if (tables.includes('reviews') && tables.includes('clients')) {
      await queryInterface.sequelize.query(`
        UPDATE reviews
        SET "createdBy" = clients."userId"
        FROM clients
        WHERE reviews."createdBy" = clients.id
      `);

      // Update foreign key (it was named clientId in initial-schema, but we renamed the column to createdBy)
      await queryInterface.removeConstraint('reviews', 'reviews_clientId_fkey').catch(() => {});
      await queryInterface.changeColumn('reviews', 'createdBy', {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      });
    }

    // 5. Drop legacy tables
    if (tables.includes('employees')) {
      await queryInterface.dropTable('employees');
    }
    if (tables.includes('clients')) {
      await queryInterface.dropTable('clients');
    }
  },

  async down(queryInterface, Sequelize) {
    // Re-creating tables and migrating back is complex and might not be fully possible if data was lost.
    // Given the roadmap, we are moving forward.
  },
};
