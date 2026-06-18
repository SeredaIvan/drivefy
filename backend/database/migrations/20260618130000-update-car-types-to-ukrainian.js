'use strict';

const UKRAINIAN_TYPES = [
  'Седан',
  'Позашляховик',
  'Купе',
  'Кабріолет',
  'Мінівен',
  'Універсал',
  'Хетчбек',
  'Пікап',
  'Мікроавтобус',
  'Електромобіль',
];

const ENGLISH_TYPES = ['Sedan', 'SUV', 'Coupe', 'Convertible', 'Van'];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // Remove old English-named types
    await queryInterface.bulkDelete('car_types', { name: ENGLISH_TYPES }, {});

    // Insert Ukrainian types (skip if already exist)
    const [existing] = await queryInterface.sequelize.query(
      `SELECT name FROM car_types WHERE name IN (${UKRAINIAN_TYPES.map(() => '?').join(',')})`,
      { replacements: UKRAINIAN_TYPES },
    );
    const existingNames = existing.map((r) => r.name);
    const toInsert = UKRAINIAN_TYPES.filter((name) => !existingNames.includes(name));

    if (toInsert.length > 0) {
      await queryInterface.bulkInsert(
        'car_types',
        toInsert.map((name) => ({ name, createdAt: new Date(), updatedAt: new Date() })),
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('car_types', { name: UKRAINIAN_TYPES }, {});
    await queryInterface.bulkInsert(
      'car_types',
      ENGLISH_TYPES.map((name) => ({ name, createdAt: new Date(), updatedAt: new Date() })),
    );
  },
};
