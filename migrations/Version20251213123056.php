<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20251213123056 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE `user` (id INT AUTO_INCREMENT NOT NULL, email VARCHAR(180) NOT NULL, roles JSON NOT NULL, password VARCHAR(255) NOT NULL, UNIQUE INDEX UNIQ_8D93D649E7927C74 (email), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE branches CHANGE name name VARCHAR(255) NOT NULL');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_869B0CE75E237E06 ON car_types (name)');
        $this->addSql('ALTER TABLE cars DROP FOREIGN KEY FK_95C71D14DCD6CC49');
        $this->addSql('ALTER TABLE cars CHANGE branch_id branch_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE cars ADD CONSTRAINT FK_95C71D14DCD6CC49 FOREIGN KEY (branch_id) REFERENCES branches (id) ON DELETE SET NULL');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_95C71D14F5AA79D0 ON cars (license_plate)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_C82E74444F97DD ON clients (phone)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_C82E74E7927C74 ON clients (email)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_C82E747F5AA943 ON clients (driver_license_number)');
        $this->addSql('ALTER TABLE employees DROP FOREIGN KEY FK_BA82C300DCD6CC49');
        $this->addSql('ALTER TABLE employees CHANGE branch_id branch_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE employees ADD CONSTRAINT FK_BA82C300DCD6CC49 FOREIGN KEY (branch_id) REFERENCES branches (id) ON DELETE SET NULL');
        $this->addSql('ALTER TABLE fines DROP FOREIGN KEY FK_5B19437E5FD6250');
        $this->addSql('ALTER TABLE fines CHANGE amount amount NUMERIC(10, 2) NOT NULL');
        $this->addSql('ALTER TABLE fines ADD CONSTRAINT FK_5B19437E5FD6250 FOREIGN KEY (rent_id) REFERENCES rents (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE insurances DROP FOREIGN KEY FK_6400CC1FC3C6F69F');
        $this->addSql('ALTER TABLE insurances ADD CONSTRAINT FK_6400CC1FC3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id) ON DELETE CASCADE');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_6400CC1FBC44F249 ON insurances (policy_number)');
        $this->addSql('ALTER TABLE maintenance_records DROP FOREIGN KEY FK_E56B1DD4C3C6F69F');
        $this->addSql('ALTER TABLE maintenance_records CHANGE description description LONGTEXT NOT NULL, CHANGE cost cost NUMERIC(10, 2) NOT NULL');
        $this->addSql('ALTER TABLE maintenance_records ADD CONSTRAINT FK_E56B1DD4C3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE payments DROP FOREIGN KEY FK_65D29B32E5FD6250');
        $this->addSql('ALTER TABLE payments CHANGE amount amount NUMERIC(10, 2) NOT NULL');
        $this->addSql('ALTER TABLE payments ADD CONSTRAINT FK_65D29B32E5FD6250 FOREIGN KEY (rent_id) REFERENCES rents (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DD19EB6921');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DD8C03F15C');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DDC3C6F69F');
        $this->addSql('ALTER TABLE rents CHANGE employee_id employee_id INT DEFAULT NULL, CHANGE total_amount total_amount NUMERIC(10, 2) NOT NULL');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DD19EB6921 FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DD8C03F15C FOREIGN KEY (employee_id) REFERENCES employees (id) ON DELETE SET NULL');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DDC3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE reviews DROP FOREIGN KEY FK_6970EB0F19EB6921');
        $this->addSql('ALTER TABLE reviews DROP FOREIGN KEY FK_6970EB0FC3C6F69F');
        $this->addSql('ALTER TABLE reviews CHANGE comment comment LONGTEXT DEFAULT NULL');
        $this->addSql('ALTER TABLE reviews ADD CONSTRAINT FK_6970EB0F19EB6921 FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE reviews ADD CONSTRAINT FK_6970EB0FC3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('DROP TABLE `user`');
        $this->addSql('ALTER TABLE reviews DROP FOREIGN KEY FK_6970EB0F19EB6921');
        $this->addSql('ALTER TABLE reviews DROP FOREIGN KEY FK_6970EB0FC3C6F69F');
        $this->addSql('ALTER TABLE reviews CHANGE comment comment LONGTEXT NOT NULL');
        $this->addSql('ALTER TABLE reviews ADD CONSTRAINT FK_6970EB0F19EB6921 FOREIGN KEY (client_id) REFERENCES clients (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE reviews ADD CONSTRAINT FK_6970EB0FC3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE branches CHANGE name name VARCHAR(100) NOT NULL');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DD19EB6921');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DDC3C6F69F');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DD8C03F15C');
        $this->addSql('ALTER TABLE rents CHANGE employee_id employee_id INT NOT NULL, CHANGE total_amount total_amount NUMERIC(10, 0) NOT NULL');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DD19EB6921 FOREIGN KEY (client_id) REFERENCES clients (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DDC3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DD8C03F15C FOREIGN KEY (employee_id) REFERENCES employees (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE payments DROP FOREIGN KEY FK_65D29B32E5FD6250');
        $this->addSql('ALTER TABLE payments CHANGE amount amount NUMERIC(10, 0) NOT NULL');
        $this->addSql('ALTER TABLE payments ADD CONSTRAINT FK_65D29B32E5FD6250 FOREIGN KEY (rent_id) REFERENCES rents (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('DROP INDEX UNIQ_869B0CE75E237E06 ON car_types');
        $this->addSql('DROP INDEX UNIQ_C82E74444F97DD ON clients');
        $this->addSql('DROP INDEX UNIQ_C82E74E7927C74 ON clients');
        $this->addSql('DROP INDEX UNIQ_C82E747F5AA943 ON clients');
        $this->addSql('ALTER TABLE fines DROP FOREIGN KEY FK_5B19437E5FD6250');
        $this->addSql('ALTER TABLE fines CHANGE amount amount NUMERIC(10, 0) NOT NULL');
        $this->addSql('ALTER TABLE fines ADD CONSTRAINT FK_5B19437E5FD6250 FOREIGN KEY (rent_id) REFERENCES rents (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE insurances DROP FOREIGN KEY FK_6400CC1FC3C6F69F');
        $this->addSql('DROP INDEX UNIQ_6400CC1FBC44F249 ON insurances');
        $this->addSql('ALTER TABLE insurances ADD CONSTRAINT FK_6400CC1FC3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE maintenance_records DROP FOREIGN KEY FK_E56B1DD4C3C6F69F');
        $this->addSql('ALTER TABLE maintenance_records CHANGE description description VARCHAR(255) NOT NULL, CHANGE cost cost NUMERIC(10, 0) NOT NULL');
        $this->addSql('ALTER TABLE maintenance_records ADD CONSTRAINT FK_E56B1DD4C3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE cars DROP FOREIGN KEY FK_95C71D14DCD6CC49');
        $this->addSql('DROP INDEX UNIQ_95C71D14F5AA79D0 ON cars');
        $this->addSql('ALTER TABLE cars CHANGE branch_id branch_id INT NOT NULL');
        $this->addSql('ALTER TABLE cars ADD CONSTRAINT FK_95C71D14DCD6CC49 FOREIGN KEY (branch_id) REFERENCES branches (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE employees DROP FOREIGN KEY FK_BA82C300DCD6CC49');
        $this->addSql('ALTER TABLE employees CHANGE branch_id branch_id INT NOT NULL');
        $this->addSql('ALTER TABLE employees ADD CONSTRAINT FK_BA82C300DCD6CC49 FOREIGN KEY (branch_id) REFERENCES branches (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
    }
}
