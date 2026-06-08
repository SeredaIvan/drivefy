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

    // 2. Seed Transmission Types (Level 1)
    await queryInterface.bulkInsert('transmission_types', [
      { id: 1, name: 'Ручна / Механіка', parentId: null, createdAt: now, updatedAt: now },
      { id: 2, name: 'Автомат', parentId: null, createdAt: now, updatedAt: now },
      { id: 6, name: 'Редуктор', parentId: null, createdAt: now, updatedAt: now },
    ]);

    // 3. Seed Transmission Types (Level 2 - Dependencies for ID 2)
    await queryInterface.bulkInsert('transmission_types', [
      { id: 3, name: 'Типтронік', parentId: 2, createdAt: now, updatedAt: now },
      { id: 4, name: 'Робот', parentId: 2, createdAt: now, updatedAt: now },
      { id: 5, name: 'Варіатор', parentId: 2, createdAt: now, updatedAt: now },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('transmission_types', null, {});
    await queryInterface.bulkDelete('fuel_types', null, {});
  },
};
