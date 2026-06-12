'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date();

    // 1. Seed Fuel Types
    const fuelTypes = [
      { name: 'Бензин', createdAt: now, updatedAt: now },
      { name: 'Дизель', createdAt: now, updatedAt: now },
      { name: 'Електро', createdAt: now, updatedAt: now },
      { name: 'Гібрид', createdAt: now, updatedAt: now },
      { name: 'Газ / Бензин', createdAt: now, updatedAt: now },
    ];
    await queryInterface.bulkInsert('fuel_types', fuelTypes);

    // 2. Seed Transmission Types (flat — the parentId hierarchy was removed
    // by migration 20260602000009-remove-transmission-hierarchy)
    await queryInterface.bulkInsert('transmission_types', [
      { id: 1, name: 'Ручна / Механіка', createdAt: now, updatedAt: now },
      { id: 2, name: 'Автомат', createdAt: now, updatedAt: now },
      { id: 3, name: 'Типтронік', createdAt: now, updatedAt: now },
      { id: 4, name: 'Робот', createdAt: now, updatedAt: now },
      { id: 5, name: 'Варіатор', createdAt: now, updatedAt: now },
      { id: 6, name: 'Редуктор', createdAt: now, updatedAt: now },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('transmission_types', null, {});
    await queryInterface.bulkDelete('fuel_types', null, {});
  },
};
