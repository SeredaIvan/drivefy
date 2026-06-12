'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('fine_history', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      // Nullable: a delete action keeps the history row after the fine is gone.
      fine_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'fines', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      rental_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'rentals', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      action: {
        type: Sequelize.ENUM('create', 'update', 'delete'),
        allowNull: false,
      },
      changes: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      changed_by_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('fine_history');
    // Drop the enum type created for the `action` column (Postgres).
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_fine_history_action";');
  },
};
