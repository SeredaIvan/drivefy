<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20251109172941 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE branches ADD name VARCHAR(100) NOT NULL');
        $this->addSql('ALTER TABLE clients ADD first_name VARCHAR(50) NOT NULL');
        $this->addSql('ALTER TABLE employees DROP FOREIGN KEY FK_BA82C30011F59C00');
        $this->addSql('DROP INDEX IDX_BA82C30011F59C00 ON employees');
        $this->addSql('ALTER TABLE employees ADD branch_id INT NOT NULL, DROP branch_id_id');
        $this->addSql('ALTER TABLE employees ADD CONSTRAINT FK_BA82C300DCD6CC49 FOREIGN KEY (branch_id) REFERENCES branches (id)');
        $this->addSql('CREATE INDEX IDX_BA82C300DCD6CC49 ON employees (branch_id)');
        $this->addSql('ALTER TABLE fines DROP FOREIGN KEY FK_5B194379E3A6CE1');
        $this->addSql('DROP INDEX IDX_5B194379E3A6CE1 ON fines');
        $this->addSql('ALTER TABLE fines ADD rent_id INT NOT NULL, DROP rent_id_id, CHANGE desctription description LONGTEXT NOT NULL');
        $this->addSql('ALTER TABLE fines ADD CONSTRAINT FK_5B19437E5FD6250 FOREIGN KEY (rent_id) REFERENCES rents (id)');
        $this->addSql('CREATE INDEX IDX_5B19437E5FD6250 ON fines (rent_id)');
        $this->addSql('ALTER TABLE maintenance_records DROP FOREIGN KEY FK_E56B1DD4A0EF1B80');
        $this->addSql('DROP INDEX IDX_E56B1DD4A0EF1B80 ON maintenance_records');
        $this->addSql('ALTER TABLE maintenance_records ADD car_id INT NOT NULL, DROP car_id_id');
        $this->addSql('ALTER TABLE maintenance_records ADD CONSTRAINT FK_E56B1DD4C3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id)');
        $this->addSql('CREATE INDEX IDX_E56B1DD4C3C6F69F ON maintenance_records (car_id)');
        $this->addSql('ALTER TABLE payments DROP FOREIGN KEY FK_65D29B329E3A6CE1');
        $this->addSql('DROP INDEX UNIQ_65D29B329E3A6CE1 ON payments');
        $this->addSql('ALTER TABLE payments ADD rent_id INT NOT NULL, DROP rent_id_id');
        $this->addSql('ALTER TABLE payments ADD CONSTRAINT FK_65D29B32E5FD6250 FOREIGN KEY (rent_id) REFERENCES rents (id)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_65D29B32E5FD6250 ON payments (rent_id)');
        $this->addSql('ALTER TABLE reviews DROP FOREIGN KEY FK_6970EB0FA0EF1B80');
        $this->addSql('ALTER TABLE reviews DROP FOREIGN KEY FK_6970EB0FDC2902E0');
        $this->addSql('DROP INDEX IDX_6970EB0FDC2902E0 ON reviews');
        $this->addSql('DROP INDEX IDX_6970EB0FA0EF1B80 ON reviews');
        $this->addSql('ALTER TABLE reviews ADD client_id INT NOT NULL, ADD car_id INT NOT NULL, DROP client_id_id, DROP car_id_id');
        $this->addSql('ALTER TABLE reviews ADD CONSTRAINT FK_6970EB0F19EB6921 FOREIGN KEY (client_id) REFERENCES clients (id)');
        $this->addSql('ALTER TABLE reviews ADD CONSTRAINT FK_6970EB0FC3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id)');
        $this->addSql('CREATE INDEX IDX_6970EB0F19EB6921 ON reviews (client_id)');
        $this->addSql('CREATE INDEX IDX_6970EB0FC3C6F69F ON reviews (car_id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE branches DROP name');
        $this->addSql('ALTER TABLE reviews DROP FOREIGN KEY FK_6970EB0F19EB6921');
        $this->addSql('ALTER TABLE reviews DROP FOREIGN KEY FK_6970EB0FC3C6F69F');
        $this->addSql('DROP INDEX IDX_6970EB0F19EB6921 ON reviews');
        $this->addSql('DROP INDEX IDX_6970EB0FC3C6F69F ON reviews');
        $this->addSql('ALTER TABLE reviews ADD client_id_id INT DEFAULT NULL, ADD car_id_id INT DEFAULT NULL, DROP client_id, DROP car_id');
        $this->addSql('ALTER TABLE reviews ADD CONSTRAINT FK_6970EB0FA0EF1B80 FOREIGN KEY (car_id_id) REFERENCES cars (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE reviews ADD CONSTRAINT FK_6970EB0FDC2902E0 FOREIGN KEY (client_id_id) REFERENCES clients (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('CREATE INDEX IDX_6970EB0FDC2902E0 ON reviews (client_id_id)');
        $this->addSql('CREATE INDEX IDX_6970EB0FA0EF1B80 ON reviews (car_id_id)');
        $this->addSql('ALTER TABLE clients DROP first_name');
        $this->addSql('ALTER TABLE fines DROP FOREIGN KEY FK_5B19437E5FD6250');
        $this->addSql('DROP INDEX IDX_5B19437E5FD6250 ON fines');
        $this->addSql('ALTER TABLE fines ADD rent_id_id INT DEFAULT NULL, DROP rent_id, CHANGE description desctription LONGTEXT NOT NULL');
        $this->addSql('ALTER TABLE fines ADD CONSTRAINT FK_5B194379E3A6CE1 FOREIGN KEY (rent_id_id) REFERENCES rents (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('CREATE INDEX IDX_5B194379E3A6CE1 ON fines (rent_id_id)');
        $this->addSql('ALTER TABLE employees DROP FOREIGN KEY FK_BA82C300DCD6CC49');
        $this->addSql('DROP INDEX IDX_BA82C300DCD6CC49 ON employees');
        $this->addSql('ALTER TABLE employees ADD branch_id_id INT DEFAULT NULL, DROP branch_id');
        $this->addSql('ALTER TABLE employees ADD CONSTRAINT FK_BA82C30011F59C00 FOREIGN KEY (branch_id_id) REFERENCES branches (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('CREATE INDEX IDX_BA82C30011F59C00 ON employees (branch_id_id)');
        $this->addSql('ALTER TABLE payments DROP FOREIGN KEY FK_65D29B32E5FD6250');
        $this->addSql('DROP INDEX UNIQ_65D29B32E5FD6250 ON payments');
        $this->addSql('ALTER TABLE payments ADD rent_id_id INT DEFAULT NULL, DROP rent_id');
        $this->addSql('ALTER TABLE payments ADD CONSTRAINT FK_65D29B329E3A6CE1 FOREIGN KEY (rent_id_id) REFERENCES rents (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_65D29B329E3A6CE1 ON payments (rent_id_id)');
        $this->addSql('ALTER TABLE maintenance_records DROP FOREIGN KEY FK_E56B1DD4C3C6F69F');
        $this->addSql('DROP INDEX IDX_E56B1DD4C3C6F69F ON maintenance_records');
        $this->addSql('ALTER TABLE maintenance_records ADD car_id_id INT DEFAULT NULL, DROP car_id');
        $this->addSql('ALTER TABLE maintenance_records ADD CONSTRAINT FK_E56B1DD4A0EF1B80 FOREIGN KEY (car_id_id) REFERENCES cars (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('CREATE INDEX IDX_E56B1DD4A0EF1B80 ON maintenance_records (car_id_id)');
    }
}
