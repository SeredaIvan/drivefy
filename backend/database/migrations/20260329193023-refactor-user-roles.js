'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    if (!tables.includes('users')) {
      return;
    }

    const columns = await queryInterface.describeTable('users');

    // Remove the old 'roles' column if it exists
    if (columns.roles) {
      await queryInterface.removeColumn('users', 'roles');
    }

    // 1. Update existing 'role' values to 'client' if they are not valid for the new enum
    await queryInterface.sequelize.query(`
      UPDATE users 
      SET role = 'client' 
      WHERE role NOT IN ('owner', 'employee', 'client') OR role IS NULL
    `);

    // 2. Clear the default value before changing the type to avoid casting issues
    await queryInterface.sequelize.query(`
      ALTER TABLE users ALTER COLUMN role DROP DEFAULT
    `);

    // 3. Change 'role' to ENUM
    // Using raw SQL for Postgres to handle the cast correctly
    await queryInterface.sequelize
      .query(
        `
      ALTER TABLE users 
      ALTER COLUMN role TYPE "enum_users_role" 
      USING role::"enum_users_role"
    `,
      )
      .catch(async (err) => {
        // If the enum doesn't exist, create it
        if (err.message.includes('type "enum_users_role" does not exist')) {
          await queryInterface.sequelize.query(
            `CREATE TYPE "enum_users_role" AS ENUM('owner', 'employee', 'client')`,
          );
          await queryInterface.sequelize.query(`
          ALTER TABLE users 
          ALTER COLUMN role TYPE "enum_users_role" 
          USING role::"enum_users_role"
        `);
        } else {
          throw err;
        }
      });

    // 4. Set the new default value
    await queryInterface.sequelize.query(`
      ALTER TABLE users ALTER COLUMN role SET DEFAULT 'client'
    `);
  },

  async down(queryInterface, Sequelize) {
    // Revert 'role' back to string
    await queryInterface.sequelize.query(`
      ALTER TABLE users ALTER COLUMN role DROP DEFAULT
    `);

    await queryInterface.changeColumn('users', 'role', {
      type: Sequelize.STRING(50),
      allowNull: false,
      defaultValue: 'client',
    });

    // Drop the enum type
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS "enum_users_role"`);

    // Add back 'roles' column
    await queryInterface.addColumn('users', 'roles', {
      type: Sequelize.JSON,
      allowNull: false,
      defaultValue: [],
    });
  },
};
