'use strict';

const { Op } = require('sequelize');

/**
 * Indexes that back the date-availability filter on GET /cars
 * (CarsService.findAll). The filter runs a UNION subquery over `rentals` and
 * `maintenance_records` matching `carId` + an overlapping [start, end] window,
 * so a composite (carId, start, end) index makes the overlap lookup fast.
 *
 * The rentals index is partial (excludes cancelled rentals) because the query
 * never considers cancelled bookings as conflicts.
 *
 * Drops are guarded with IF EXISTS so the migration is safe to re-run after a
 * partial failure.
 */
module.exports = {
  up: async (queryInterface) => {
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS "rentals_availability_idx";');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS "maintenance_availability_idx";');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS "cars_insurance_expiry_idx";');

    await queryInterface.addIndex('rentals', ['carId', 'start_date', 'end_date'], {
      name: 'rentals_availability_idx',
      where: { status: { [Op.ne]: 'cancelled' } },
    });

    await queryInterface.addIndex('maintenance_records', ['carId', 'dateStart', 'dateEnd'], {
      name: 'maintenance_availability_idx',
    });

    await queryInterface.addIndex('cars', ['insurance_expiry_date'], {
      name: 'cars_insurance_expiry_idx',
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeIndex('rentals', 'rentals_availability_idx');
    await queryInterface.removeIndex('maintenance_records', 'maintenance_availability_idx');
    await queryInterface.removeIndex('cars', 'cars_insurance_expiry_idx');
  },
};
