'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * PostgreSQL doesn't allow adding new values to an enum type inside a transaction block 
     * in older versions, and Sequelize runs migrations in transactions by default.
     * We use raw SQL with 'COMMIT' if needed, but 'ALTER TYPE ... ADD VALUE' usually 
     * works fine if handled correctly.
     */
    return queryInterface.sequelize.query(
      "ALTER TYPE \"enum_users_role\" ADD VALUE IF NOT EXISTS 'admin';"
    );
  },

  async down(queryInterface, Sequelize) {
    /**
     * Removing a value from an ENUM is not supported in PostgreSQL.
     * The only way to 'undo' is to recreate the type, but that's risky 
     * if data exists. For safety, we usually leave it.
     */
    console.log('Down migration for ENUM update is not fully supported in Postgres without recreating the type.');
  }
};
