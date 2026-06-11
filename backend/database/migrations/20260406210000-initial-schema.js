'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    if (!tables.includes('users')) {
      await queryInterface.createTable('users', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        name: { type: Sequelize.STRING(255), allowNull: false },
        surname: { type: Sequelize.STRING(255), allowNull: false },
        email: { type: Sequelize.STRING(255), unique: true, allowNull: false },
        phone: { type: Sequelize.STRING(20), allowNull: false },
        password: { type: Sequelize.STRING(255), allowNull: false },
        role: {
          type: Sequelize.ENUM('owner', 'employee', 'client'),
          allowNull: false,
          defaultValue: 'client',
        },
        salonId: { type: Sequelize.INTEGER, allowNull: true },
        driver_licence_number: { type: Sequelize.STRING(100), allowNull: true },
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
    }

    if (!tables.includes('car_types')) {
      await queryInterface.createTable('car_types', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        name: { type: Sequelize.STRING(50), unique: true, allowNull: false },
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
    }
    if (!tables.includes('clients')) {
      await queryInterface.createTable('clients', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        first_name: { type: Sequelize.STRING(50), allowNull: false },
        last_name: { type: Sequelize.STRING(50), allowNull: false },
        phone: { type: Sequelize.STRING(20), unique: true, allowNull: false },
        email: { type: Sequelize.STRING(100), unique: true, allowNull: false },
        driver_license_number: { type: Sequelize.STRING(50), unique: true, allowNull: false },
        registration_date: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
        userId: {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: { model: 'users', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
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
    }

    if (!tables.includes('cars')) {
      await queryInterface.createTable('cars', {
        id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
        brand: { type: Sequelize.STRING(255), allowNull: false },
        model: { type: Sequelize.STRING(255), allowNull: false },
        year: { type: Sequelize.INTEGER, allowNull: false },
        licensePlate: { type: Sequelize.STRING(20), allowNull: false },
        typeId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'car_types', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        pickupPointId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'pickup_points', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        dailyPrice: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
        status: {
          type: Sequelize.ENUM('available', 'rented', 'maintenance', 'unavailable'),
          allowNull: false,
        },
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
    }

    if (!tables.includes('rents')) {
      await queryInterface.createTable('rents', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        clientId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'clients', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        carId: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: 'cars', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        employeeId: {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: { model: 'employees', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        },
        start_date: { type: Sequelize.DATE, allowNull: false },
        end_date: { type: Sequelize.DATE, allowNull: false },
        total_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
        status: {
          type: Sequelize.ENUM('pending', 'active', 'completed', 'cancelled'),
          allowNull: false,
        },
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
    }

    if (!tables.includes('payments')) {
      await queryInterface.createTable('payments', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        rentId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'rents', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        payment_date: { type: Sequelize.DATE, allowNull: false },
        amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
        method: {
          type: Sequelize.ENUM('card', 'cash', 'transfer'),
          allowNull: false,
        },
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
    }

    if (!tables.includes('fines')) {
      await queryInterface.createTable('fines', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        rentId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'rents', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        description: { type: Sequelize.TEXT, allowNull: false },
        amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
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
    }
    if (!tables.includes('insurances')) {
      await queryInterface.createTable('insurances', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        carId: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: 'cars', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        company_name: { type: Sequelize.STRING(100), allowNull: false },
        policy_number: { type: Sequelize.STRING(100), unique: true, allowNull: false },
        expiry_date: { type: Sequelize.DATE, allowNull: false },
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
    }

    if (!tables.includes('maintenance_records')) {
      await queryInterface.createTable('maintenance_records', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        carId: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: 'cars', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        date: { type: Sequelize.DATE, allowNull: false },
        description: { type: Sequelize.TEXT, allowNull: false },
        cost: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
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
    }

    if (!tables.includes('reviews')) {
      await queryInterface.createTable('reviews', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
        clientId: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'clients', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        carId: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: 'cars', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE',
        },
        rating: { type: Sequelize.INTEGER, allowNull: false },
        comment: { type: Sequelize.TEXT, allowNull: true },
        date: { type: Sequelize.DATE, allowNull: false },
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
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('reviews');
    await queryInterface.dropTable('maintenance_records');
    await queryInterface.dropTable('insurances');
    await queryInterface.dropTable('fines');
    await queryInterface.dropTable('payments');
    await queryInterface.dropTable('rents');
    await queryInterface.dropTable('cars');
    await queryInterface.dropTable('clients');
    await queryInterface.dropTable('car_types');
    await queryInterface.dropTable('users');
  },
};
