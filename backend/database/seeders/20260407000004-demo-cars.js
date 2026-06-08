'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Get required IDs
    const [[kyiv]] = await queryInterface.sequelize.query(
      "SELECT id FROM cities WHERE name = 'Kyiv' LIMIT 1",
    );
    const [[point]] = await queryInterface.sequelize.query(
      `SELECT id FROM pickup_points WHERE "cityId" = ${kyiv.id} LIMIT 1`,
    );
    const [[company]] = await queryInterface.sequelize.query('SELECT id FROM companies LIMIT 1');

    const [types] = await queryInterface.sequelize.query('SELECT id, name FROM car_types');
    const [brands] = await queryInterface.sequelize.query('SELECT id, name FROM car_brands');
    const [models] = await queryInterface.sequelize.query('SELECT id, name, "brandId" FROM car_models');

    const getType = (name) => types.find((t) => t.name === name)?.id;
    const getBrand = (name) => brands.find((b) => b.name === name)?.id;
    const getModel = (name) => models.find((m) => m.name === name)?.id;

    if (!kyiv || !point || !company) return;

    // 2. Create Insurances first
    const insurances = [
      { company_name: 'PZU', policy_number: 'POL-111', expiry_date: new Date('2027-01-01'), createdAt: new Date(), updatedAt: new Date() },
      { company_name: 'TAS', policy_number: 'POL-222', expiry_date: new Date('2027-01-01'), createdAt: new Date(), updatedAt: new Date() },
      { company_name: 'Oranta', policy_number: 'POL-333', expiry_date: new Date('2027-01-01'), createdAt: new Date(), updatedAt: new Date() },
      { company_name: 'Universalna', policy_number: 'POL-444', expiry_date: new Date('2027-01-01'), createdAt: new Date(), updatedAt: new Date() },
      { company_name: 'INGO', policy_number: 'POL-555', expiry_date: new Date('2027-01-01'), createdAt: new Date(), updatedAt: new Date() },
    ];

    for (const ins of insurances) {
      const [existing] = await queryInterface.sequelize.query(
        `SELECT id FROM insurances WHERE policy_number = '${ins.policy_number}'`,
      );
      if (existing.length === 0) {
        await queryInterface.bulkInsert('insurances', [ins]);
      }
    }

    const [allInsurances] = await queryInterface.sequelize.query('SELECT id, policy_number FROM insurances');
    const getIns = (num) => allInsurances.find((i) => i.policy_number === num)?.id;

    // 3. Seed Cars
    const cars = [
      {
        id: '111e8400-e29b-41d4-a716-446655440001',
        brandId: getBrand('BMW'),
        modelId: getModel('X5'),
        companyId: company.id,
        insuranceId: getIns('POL-111'),
        year: 2022,
        licensePlate: 'AA0001BB',
        typeId: getType('SUV') || getType('Sedan'), // Fallback if SUV not found
        pickupPointId: point.id,
        dailyPrice: 3500.0,
        status: 'available',
        engineCapacity: 3.0,
        viewsCount: 150,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '222e8400-e29b-41d4-a716-446655440002',
        brandId: getBrand('Toyota'),
        modelId: getModel('Corolla'),
        companyId: company.id,
        insuranceId: getIns('POL-222'),
        year: 2021,
        licensePlate: 'AA0002BB',
        typeId: getType('Sedan'),
        pickupPointId: point.id,
        dailyPrice: 1200.0,
        status: 'available',
        engineCapacity: 1.6,
        viewsCount: 120,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '333e8400-e29b-41d4-a716-446655440003',
        brandId: getBrand('BMW'),
        modelId: getModel('3 Series'),
        companyId: company.id,
        insuranceId: getIns('POL-333'),
        year: 2020,
        licensePlate: 'AA0003BB',
        typeId: getType('Sedan'),
        pickupPointId: point.id,
        dailyPrice: 1800.0,
        status: 'available',
        engineCapacity: 2.0,
        viewsCount: 90,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '444e8400-e29b-41d4-a716-446655440004',
        brandId: getBrand('Toyota'),
        modelId: getModel('Rav4'),
        companyId: company.id,
        insuranceId: getIns('POL-444'),
        year: 2022,
        licensePlate: 'AA0004BB',
        typeId: getType('SUV') || getType('Sedan'),
        pickupPointId: point.id,
        dailyPrice: 2500.0,
        status: 'available',
        engineCapacity: 2.5,
        viewsCount: 200,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '555e8400-e29b-41d4-a716-446655440005',
        brandId: getBrand('Mercedes-Benz'),
        modelId: getModel('C-Class') || getModel('Camry'), // Fallback if C-Class not in models seeder
        companyId: company.id,
        insuranceId: getIns('POL-555'),
        year: 2023,
        licensePlate: 'AA0005BB',
        typeId: getType('Sedan'),
        pickupPointId: point.id,
        dailyPrice: 4000.0,
        status: 'available',
        engineCapacity: 2.0,
        viewsCount: 300,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    for (const car of cars) {
      if (!car.brandId || !car.modelId || !car.insuranceId) continue;
      
      const [existing] = await queryInterface.sequelize.query(
        `SELECT id FROM cars WHERE id = '${car.id}'`,
      );
      if (existing.length === 0) {
        await queryInterface.bulkInsert('cars', [car]);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    const ids = [
      '111e8400-e29b-41d4-a716-446655440001',
      '222e8400-e29b-41d4-a716-446655440002',
      '333e8400-e29b-41d4-a716-446655440003',
      '444e8400-e29b-41d4-a716-446655440004',
      '555e8400-e29b-41d4-a716-446655440005',
    ];
    await queryInterface.bulkDelete('cars', { id: ids }, {});
    await queryInterface.bulkDelete('insurances', { policy_number: ['POL-111', 'POL-222', 'POL-333', 'POL-444', 'POL-555'] }, {});
  },
};
