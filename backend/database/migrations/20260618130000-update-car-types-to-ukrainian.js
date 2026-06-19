'use strict';

// Rename existing English types in-place (preserves IDs → no FK violations).
// IDs 1-5 were inserted by the car-types seeder in this fixed order.
const RENAMES = [
  { id: 1, from: 'Sedan',       to: 'Седан' },
  { id: 2, from: 'SUV',         to: 'Позашляховик' },
  { id: 3, from: 'Coupe',       to: 'Купе' },
  { id: 4, from: 'Convertible', to: 'Кабріолет' },
  { id: 5, from: 'Van',         to: 'Мінівен' },
];

const EXTRA_TYPES = ['Універсал', 'Хетчбек', 'Пікап', 'Мікроавтобус', 'Електромобіль'];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    for (const { id, to } of RENAMES) {
      await queryInterface.sequelize.query(
        `UPDATE car_types SET name = ?, "updatedAt" = ? WHERE id = ?`,
        { replacements: [to, now, id] },
      );
    }

    const allUkrainian = [...RENAMES.map((r) => r.to), ...EXTRA_TYPES];
    const [existing] = await queryInterface.sequelize.query(
      `SELECT name FROM car_types WHERE name IN (${allUkrainian.map(() => '?').join(',')})`,
      { replacements: allUkrainian },
    );
    const existingNames = new Set(existing.map((r) => r.name));
    const toInsert = EXTRA_TYPES
      .filter((name) => !existingNames.has(name))
      .map((name) => ({ name, createdAt: now, updatedAt: now }));

    if (toInsert.length > 0) {
      await queryInterface.bulkInsert('car_types', toInsert);
    }
  },

  async down(queryInterface) {
    const now = new Date();

    await queryInterface.bulkDelete('car_types', { name: EXTRA_TYPES }, {});

    for (const { id, from } of RENAMES) {
      await queryInterface.sequelize.query(
        `UPDATE car_types SET name = ?, "updatedAt" = ? WHERE id = ?`,
        { replacements: [from, now, id] },
      );
    }
  },
};
