'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const brands = [
      "Toyota", "BMW", "Mercedes-Benz", "Volkswagen", "Audi", "Ford", "Honda", "Hyundai", "Kia", "Lexus", 
      "Mazda", "Nissan", "Renault", "Skoda", "Tesla", "Volvo", "Mitsubishi", "Land Rover", "Peugeot", "Citroen", 
      "Fiat", "Chevrolet", "Subaru", "Porsche", "Jaguar", "Opel", "Seat", "Suzuki", "Jeep", "Alfa Romeo", 
      "Ferrari", "Lamborghini", "Maserati", "Bentley", "Rolls-Royce", "Aston Martin", "McLaren", "Mini", "Smart", "Dacia", 
      "Infiniti", "Acura", "Cadillac", "GMC", "Buick", "Chrysler", "Dodge", "Lincoln", "SsangYong", "Daewoo", 
      "Lada", "Iveco", "Scania", "BYD", "MG", "Geely", "Chery", "Great Wall", "Haval", "ЗАЗ", 
      "УАЗ", "Daihatsu", "Rover", "Lancia", "Hummer", "Isuzu", "Dadi", "Pontiac", "Fisker", "JAC", 
      "Lifan", "FAW", "Dongfeng", "ВАЗ / Lada", "ГАЗ", "Богдан", "ДС", "Джетур", "Люсід", "Полестар", 
      "Равон", "Рівіан"
    ];

    // Fetch existing brands to avoid duplicates
    const [existingBrands] = await queryInterface.sequelize.query(
      'SELECT name FROM car_brands'
    );
    const existingNames = new Set(existingBrands.map(b => b.name));

    const brandsToInsert = brands
      .filter(name => !existingNames.has(name))
      .map(name => ({
        name,
        createdAt: new Date(),
        updatedAt: new Date()
      }));

    if (brandsToInsert.length > 0) {
      await queryInterface.bulkInsert('car_brands', brandsToInsert);
    }
  },

  async down(queryInterface, Sequelize) {
    // We don't necessarily want to delete all brands in down migration 
    // as some might have been added manually or by other migrations,
    // but for completeness, we could remove the ones we added if they have no associated models.
    // However, typically seeding migrations are kept as-is or handled carefully.
  },
};
