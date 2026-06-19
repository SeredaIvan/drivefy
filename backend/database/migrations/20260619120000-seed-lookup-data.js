'use strict';

const FUEL_TYPES = [
  'Бензин',
  'Дизель',
  'Електро',
  'Гібрид',
  'Газ / Бензин',
];

const TRANSMISSION_TYPES = [
  { id: 1, name: 'Ручна / Механіка' },
  { id: 2, name: 'Автомат' },
  { id: 3, name: 'Типтронік' },
  { id: 4, name: 'Робот' },
  { id: 5, name: 'Варіатор' },
  { id: 6, name: 'Редуктор' },
];

const CAR_TYPES = [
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

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // --- fuel_types ---
    const [existingFuel] = await queryInterface.sequelize.query(
      `SELECT name FROM fuel_types WHERE name IN (${FUEL_TYPES.map(() => '?').join(',')})`,
      { replacements: FUEL_TYPES },
    );
    const existingFuelNames = new Set(existingFuel.map((r) => r.name));
    const fuelToInsert = FUEL_TYPES
      .filter((name) => !existingFuelNames.has(name))
      .map((name) => ({ name, createdAt: now, updatedAt: now }));
    if (fuelToInsert.length > 0) {
      await queryInterface.bulkInsert('fuel_types', fuelToInsert);
    }

    // --- transmission_types ---
    const [existingTrans] = await queryInterface.sequelize.query(
      `SELECT id FROM transmission_types WHERE id IN (${TRANSMISSION_TYPES.map(() => '?').join(',')})`,
      { replacements: TRANSMISSION_TYPES.map((t) => t.id) },
    );
    const existingTransIds = new Set(existingTrans.map((r) => r.id));
    const transToInsert = TRANSMISSION_TYPES
      .filter((t) => !existingTransIds.has(t.id))
      .map((t) => ({ id: t.id, name: t.name, createdAt: now, updatedAt: now }));
    if (transToInsert.length > 0) {
      await queryInterface.bulkInsert('transmission_types', transToInsert);
    }

    // --- car_types ---
    const [existingTypes] = await queryInterface.sequelize.query(
      `SELECT name FROM car_types WHERE name IN (${CAR_TYPES.map(() => '?').join(',')})`,
      { replacements: CAR_TYPES },
    );
    const existingTypeNames = new Set(existingTypes.map((r) => r.name));
    const typesToInsert = CAR_TYPES
      .filter((name) => !existingTypeNames.has(name))
      .map((name) => ({ name, createdAt: now, updatedAt: now }));
    if (typesToInsert.length > 0) {
      await queryInterface.bulkInsert('car_types', typesToInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('fuel_types', { name: FUEL_TYPES }, {});
    await queryInterface.bulkDelete('transmission_types', {
      name: TRANSMISSION_TYPES.map((t) => t.name),
    }, {});
    await queryInterface.bulkDelete('car_types', { name: CAR_TYPES }, {});
  },
};
