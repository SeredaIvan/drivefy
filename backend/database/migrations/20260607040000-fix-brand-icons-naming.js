'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const [brands] = await queryInterface.sequelize.query(
      'SELECT id, name FROM car_brands'
    );

    for (const brand of brands) {
      // Та сама логіка нормалізації, що була в скрипті перейменування файлів
      const sanitizedName = brand.name
        .replace(/\s+\/\s+/g, '-')
        .replace(/\s+-\s+/g, '-')
        .replace(/\s+/g, '-')
        .replace(/\//g, '-')
        .replace(/-+/g, '-');

      const logoUrl = `/autoBrandIcons/${sanitizedName}.svg`;

      await queryInterface.sequelize.query(
        `UPDATE car_brands SET "logoUrl" = :logoUrl WHERE id = :id`,
        {
          replacements: { logoUrl, id: brand.id }
        }
      );
    }
  },

  async down(queryInterface, Sequelize) {
    // В реверсі ми просто залишаємо як є або повертаємо пробіли, 
    // але краще залишити нормалізовані імена.
  },
};
