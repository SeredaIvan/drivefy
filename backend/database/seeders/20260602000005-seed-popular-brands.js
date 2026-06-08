'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const brands = [
      { name: 'Toyota' },
      { name: 'BMW' },
      { name: 'Mercedes-Benz' },
      { name: 'Volkswagen' },
      { name: 'Audi' },
      { name: 'Ford' },
      { name: 'Honda' },
      { name: 'Hyundai' },
      { name: 'Kia' },
      { name: 'Lexus' },
      { name: 'Mazda' },
      { name: 'Nissan' },
      { name: 'Renault' },
      { name: 'Skoda' },
      { name: 'Tesla' },
      { name: 'Volvo' },
      { name: 'Mitsubishi' },
      { name: 'Land Rover' },
      { name: 'Peugeot' },
      { name: 'Citroen' },
      { name: 'Fiat' },
      { name: 'Chevrolet' },
      { name: 'Subaru' },
      { name: 'Porsche' },
      { name: 'Jaguar' },
      { name: 'Opel' },
      { name: 'Seat' },
      { name: 'Suzuki' },
      { name: 'Jeep' },
      { name: 'Alfa Romeo' },
      // Additional 30+ brands
      { name: 'Ferrari' },
      { name: 'Lamborghini' },
      { name: 'Maserati' },
      { name: 'Bentley' },
      { name: 'Rolls-Royce' },
      { name: 'Aston Martin' },
      { name: 'McLaren' },
      { name: 'Bugatti' },
      { name: 'Mini' },
      { name: 'Smart' },
      { name: 'Dacia' },
      { name: 'Infiniti' },
      { name: 'Acura' },
      { name: 'Cadillac' },
      { name: 'GMC' },
      { name: 'Buick' },
      { name: 'Chrysler' },
      { name: 'Dodge' },
      { name: 'RAM' },
      { name: 'Lincoln' },
      { name: 'SsangYong' },
      { name: 'Daewoo' },
      { name: 'Lada' },
      { name: 'Iveco' },
      { name: 'MAN' },
      { name: 'Scania' },
      { name: 'BYD' },
      { name: 'MG' },
      { name: 'Geely' },
      { name: 'Chery' },
      { name: 'Great Wall' },
      { name: 'Haval' },
      { name: 'Genesis' },
      { name: 'Lotus' },
      { name: 'Pagani' }
    ];

    const now = new Date();
    const brandsToInsert = brands.map(brand => ({
      ...brand,
      createdAt: now,
      updatedAt: now,
    }));

    // Use a loop to check existence or just attempt to insert and ignore duplicates if supported
    // For simplicity and compatibility, we'll check each brand
    for (const brand of brandsToInsert) {
      const [existing] = await queryInterface.sequelize.query(
        `SELECT id FROM car_brands WHERE name = '${brand.name.replace(/'/g, "''")}' LIMIT 1`
      );
      
      if (existing.length === 0) {
        await queryInterface.bulkInsert('car_brands', [brand]);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    const brandNames = [
      'Toyota', 'BMW', 'Mercedes-Benz', 'Volkswagen', 'Audi', 'Ford', 'Honda', 
      'Hyundai', 'Kia', 'Lexus', 'Mazda', 'Nissan', 'Renault', 'Skoda', 'Tesla', 
      'Volvo', 'Mitsubishi', 'Land Rover', 'Peugeot', 'Citroen', 'Fiat', 
      'Chevrolet', 'Subaru', 'Porsche', 'Jaguar', 'Opel', 'Seat', 'Suzuki', 
      'Jeep', 'Alfa Romeo', 'Ferrari', 'Lamborghini', 'Maserati', 'Bentley',
      'Rolls-Royce', 'Aston Martin', 'McLaren', 'Bugatti', 'Mini', 'Smart',
      'Dacia', 'Infiniti', 'Acura', 'Cadillac', 'GMC', 'Buick', 'Chrysler',
      'Dodge', 'RAM', 'Lincoln', 'SsangYong', 'Daewoo', 'Lada', 'Iveco',
      'MAN', 'Scania', 'BYD', 'MG', 'Geely', 'Chery', 'Great Wall', 'Haval',
      'Genesis', 'Lotus', 'Pagani'
    ];
    await queryInterface.bulkDelete('car_brands', {
      name: { [Sequelize.Op.in]: brandNames }
    }, {});
  },
};
