'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();

    if (!tables.includes('pickup_points')) {
      await queryInterface.createTable('pickup_points', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        name: { type: Sequelize.STRING(100), allowNull: true },
        address: { type: Sequelize.STRING(255), allowNull: false },
        phone: { type: Sequelize.STRING(20), allowNull: false },
        isSalon: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
        companyId: { type: Sequelize.INTEGER, allowNull: true },
        cityId: { type: Sequelize.INTEGER, allowNull: true },
        mapLocation: { type: Sequelize.STRING(255), allowNull: true },
        viewsCount: { type: Sequelize.INTEGER, allowNull: true, defaultValue: 0 },
        createDate: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
        updatedDate: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
      });
    } else {
      const columns = await queryInterface.describeTable('pickup_points');
      if (!columns.name)
        await queryInterface.addColumn('pickup_points', 'name', {
          type: Sequelize.STRING(100),
          allowNull: true,
        });
      if (!columns.address)
        await queryInterface.addColumn('pickup_points', 'address', {
          type: Sequelize.STRING(255),
          allowNull: false,
          defaultValue: '',
        });
      if (!columns.phone)
        await queryInterface.addColumn('pickup_points', 'phone', {
          type: Sequelize.STRING(20),
          allowNull: false,
          defaultValue: '',
        });
      if (!columns.isSalon)
        await queryInterface.addColumn('pickup_points', 'isSalon', {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        });
      if (!columns.createDate)
        await queryInterface.addColumn('pickup_points', 'createDate', {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        });
      if (!columns.updatedDate)
        await queryInterface.addColumn('pickup_points', 'updatedDate', {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        });
    }

    if (!tables.includes('employees')) {
      const userIdColumn = tables.includes('users')
        ? {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: { model: 'users', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
          }
        : { type: Sequelize.INTEGER, allowNull: true };

      await queryInterface.createTable('employees', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        firstName: { type: Sequelize.STRING(50), allowNull: false },
        lastName: { type: Sequelize.STRING(50), allowNull: false },
        position: { type: Sequelize.STRING(50), allowNull: false },
        pickupPointId: {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: { model: 'pickup_points', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        hireDate: { type: Sequelize.DATE, allowNull: false },
        userId: userIdColumn,
        createdAt: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
        updatedAt: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
      });
    } else {
      const columns = await queryInterface.describeTable('employees');
      if (!columns.firstName)
        await queryInterface.addColumn('employees', 'firstName', {
          type: Sequelize.STRING(50),
          allowNull: false,
          defaultValue: '',
        });
      if (!columns.lastName)
        await queryInterface.addColumn('employees', 'lastName', {
          type: Sequelize.STRING(50),
          allowNull: false,
          defaultValue: '',
        });
      if (!columns.position)
        await queryInterface.addColumn('employees', 'position', {
          type: Sequelize.STRING(50),
          allowNull: false,
          defaultValue: '',
        });
      if (!columns.pickupPointId)
        await queryInterface.addColumn('employees', 'pickupPointId', {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: { model: 'pickup_points', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        });
      if (!columns.hireDate)
        await queryInterface.addColumn('employees', 'hireDate', {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        });
      if (!columns.userId)
        await queryInterface.addColumn('employees', 'userId', {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: { model: 'users', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        });
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('employees');
    await queryInterface.dropTable('pickup_points');
  },
};
