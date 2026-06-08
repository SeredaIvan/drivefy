'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Postgres doesn't allow adding ENUM values within a transaction in older versions,
    // but Sequelize usually handles this if we use queryInterface.sequelize.query.
    // We add 'cvt' (variator) to the transmission type enum.
    await queryInterface.sequelize.query('ALTER TYPE "enum_cars_transmissionType" ADD VALUE IF NOT EXISTS \'cvt\';');
  },

  async down(queryInterface, Sequelize) {
    // Removing values from ENUM is not supported in PostgreSQL.
    // The workaround would be to drop and recreate the type, but that's risky if data exists.
    // For now, we leave it as is, which is generally acceptable for enums.
  }
};
