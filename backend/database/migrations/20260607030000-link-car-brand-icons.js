'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const iconFiles = [
      "Богдан.svg", "ВАЗ - Lada.svg", "ГАЗ.svg", "Джетур.svg", "ДС.svg", "ЗАЗ.svg", 
      "Люсід.svg", "Полестар.svg", "Равон.svg", "Рівіан.svg", "УАЗ.svg", "Acura.svg", 
      "Alfa Romeo.svg", "Aston Martin.svg", "Audi.svg", "Bentley.svg", "BMW.svg", 
      "Buick.svg", "BYD.svg", "Cadillac.svg", "Chery.svg", "Chevrolet.svg", 
      "Chrysler.svg", "Citroen.svg", "Dacia.svg", "Dadi.svg", "Daewoo.svg", 
      "Daihatsu.svg", "Dodge.svg", "Dongfeng.svg", "FAW.svg", "Ferrari.svg", 
      "Fiat.svg", "Fisker.svg", "Ford.svg", "Geely.svg", "GMC.svg", "Great Wall.svg", 
      "Haval.svg", "Honda.svg", "Hummer.svg", "Hyundai.svg", "Infiniti.svg", 
      "Isuzu.svg", "Iveco.svg", "JAC.svg", "Jaguar.svg", "Jeep.svg", "Kia.svg", 
      "Lada.svg", "Lamborghini.svg", "Lancia.svg", "Land Rover.svg", "Lexus.svg", 
      "Lifan.svg", "Lincoln.svg", "Maserati.svg", "Mazda.svg", "McLaren.svg", 
      "Mercedes-Benz.svg", "MG.svg", "Mini.svg", "Mitsubishi.svg", "Nissan.svg", 
      "Opel.svg", "Peugeot.svg", "Pontiac.svg", "Porsche.svg", "Renault.svg", 
      "Rolls-Royce.svg", "Rover.svg", "Scania.svg", "Seat.svg", "Skoda.svg", 
      "Smart.svg", "SsangYong.svg", "Subaru.svg", "Suzuki.svg", "Tesla.svg", 
      "Toyota.svg", "Volkswagen.svg", "Volvo.svg"
    ];

    const [brands] = await queryInterface.sequelize.query(
      'SELECT id, name FROM car_brands'
    );

    for (const brand of brands) {
      let iconFile = null;

      // 1. Try exact match
      const exactMatch = iconFiles.find(f => f === `${brand.name}.svg`);
      if (exactMatch) {
        iconFile = exactMatch;
      } 
      // 2. Special mapping for VAZ / Lada
      else if (brand.name === "ВАЗ / Lada") {
        iconFile = "ВАЗ - Lada.svg";
      }
      // 3. Fallback to Lada if VAZ / Lada but file is just Lada.svg (already handled above)
      
      if (iconFile) {
        await queryInterface.sequelize.query(
          `UPDATE car_brands SET "logoUrl" = :logoUrl WHERE id = :id`,
          {
            replacements: {
              logoUrl: `/autoBrandIcons/${iconFile}`,
              id: brand.id
            }
          }
        );
      }
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      'UPDATE car_brands SET "logoUrl" = NULL'
    );
  },
};
