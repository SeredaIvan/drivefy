'use strict';

module.exports = {
  up: async (queryInterface) => {
    await queryInterface.sequelize.query(`
      UPDATE cars
      SET "averageRating" = subquery.avg
      FROM (
        SELECT "carId", ROUND(AVG(rating)::numeric, 1) AS avg
        FROM reviews
        GROUP BY "carId"
      ) subquery
      WHERE cars.id = subquery."carId"
    `);
  },

  down: async (queryInterface) => {
    await queryInterface.sequelize.query(`
      UPDATE cars SET "averageRating" = NULL
    `);
  },
};
