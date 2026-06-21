'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      await queryInterface.sequelize.query("ALTER TYPE enum_rents_status ADD VALUE 'awaiting_pickup';");
    } catch (error) {
      // Ignore error if the value already exists
      if (!error.message.includes('already exists')) {
        throw error;
      }
    }
  },

  down: async (queryInterface, Sequelize) => {
    // PostgreSQL does not support easily removing values from an enum type.
    // A full down migration would require creating a new enum type without the value, 
    // migrating data, and replacing the type, which is generally not recommended for simple additions.
  }
};
