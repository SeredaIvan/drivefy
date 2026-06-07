'use strict';

const fs = require('fs');
const path = require('path');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const dataPath = path.join(__dirname, '..', 'data', 'autoModels.json');
    if (!fs.existsSync(dataPath)) {
      console.warn('Seed data file not found:', dataPath);
      return;
    }

    const autoModelsData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    
    // Fetch all brands to map brand name -> id
    const [brands] = await queryInterface.sequelize.query(
      'SELECT id, name FROM car_brands'
    );
    
    const brandMap = {};
    brands.forEach(b => {
      brandMap[b.name] = b.id;
    });

    const modelsToInsert = [];
    const now = new Date();

    for (const brandName in autoModelsData) {
      const brandId = brandMap[brandName];
      if (brandId) {
        const models = autoModelsData[brandName];
        
        // Fetch existing models for this brand to avoid duplicates
        const [existingModels] = await queryInterface.sequelize.query(
          `SELECT name FROM car_models WHERE "brandId" = :brandId`,
          {
            replacements: { brandId }
          }
        );
        const existingModelNames = new Set(existingModels.map(m => m.name));

        models.forEach(modelName => {
          if (!existingModelNames.has(modelName)) {
            modelsToInsert.push({
              name: modelName,
              brandId: brandId,
              createdAt: now,
              updatedAt: now
            });
          }
        });
      }
    }

    if (modelsToInsert.length > 0) {
      // Sequelize bulkInsert might have limit on number of items, 
      // but let's try it first. For large datasets we might need to chunk.
      // 32kb JSON shouldn't be too many models to hit postgres limits easily.
      await queryInterface.bulkInsert('car_models', modelsToInsert);
    }
  },

  async down(queryInterface, Sequelize) {
    // Usually we don't delete data in down migration unless it's very specific.
  },
};
