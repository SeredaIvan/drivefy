<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20251109171609 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE branches (id INT AUTO_INCREMENT NOT NULL, address VARCHAR(255) NOT NULL, phone VARCHAR(20) NOT NULL, PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE car_types (id INT AUTO_INCREMENT NOT NULL, name VARCHAR(50) NOT NULL, PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE cars (id INT AUTO_INCREMENT NOT NULL, type_id INT NOT NULL, branch_id INT NOT NULL, brand VARCHAR(50) NOT NULL, model VARCHAR(50) NOT NULL, year INT NOT NULL, license_plate VARCHAR(20) NOT NULL, status VARCHAR(255) NOT NULL, daily_price NUMERIC(10, 2) NOT NULL, INDEX IDX_95C71D14C54C8C93 (type_id), INDEX IDX_95C71D14DCD6CC49 (branch_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE clients (id INT AUTO_INCREMENT NOT NULL, last_name VARCHAR(50) NOT NULL, phone VARCHAR(20) NOT NULL, email VARCHAR(100) NOT NULL, driver_license_number VARCHAR(50) NOT NULL, registration_date DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE employees (id INT AUTO_INCREMENT NOT NULL, branch_id_id INT DEFAULT NULL, first_name VARCHAR(50) NOT NULL, last_name VARCHAR(50) NOT NULL, position VARCHAR(50) NOT NULL, hire_date DATE NOT NULL, INDEX IDX_BA82C30011F59C00 (branch_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE fines (id INT AUTO_INCREMENT NOT NULL, rent_id_id INT DEFAULT NULL, desctription LONGTEXT NOT NULL, amount NUMERIC(10, 0) NOT NULL, INDEX IDX_5B194379E3A6CE1 (rent_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE insurances (id INT AUTO_INCREMENT NOT NULL, car_id_id INT DEFAULT NULL, company_name VARCHAR(100) NOT NULL, policy_number VARCHAR(100) NOT NULL, expiry_date DATE NOT NULL, UNIQUE INDEX UNIQ_6400CC1FA0EF1B80 (car_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE maintenance_records (id INT AUTO_INCREMENT NOT NULL, car_id_id INT DEFAULT NULL, date DATE NOT NULL, description VARCHAR(255) NOT NULL, cost NUMERIC(10, 0) NOT NULL, INDEX IDX_E56B1DD4A0EF1B80 (car_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE payments (id INT AUTO_INCREMENT NOT NULL, rent_id_id INT DEFAULT NULL, payment_date DATE NOT NULL, amount NUMERIC(10, 0) NOT NULL, method VARCHAR(255) NOT NULL, UNIQUE INDEX UNIQ_65D29B329E3A6CE1 (rent_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE rents (id INT AUTO_INCREMENT NOT NULL, client_id_id INT DEFAULT NULL, car_id_id INT DEFAULT NULL, employee_id_id INT DEFAULT NULL, start_date DATE NOT NULL, end_date DATE NOT NULL, total_amount NUMERIC(10, 0) NOT NULL, status VARCHAR(255) NOT NULL, INDEX IDX_89DE39DDDC2902E0 (client_id_id), INDEX IDX_89DE39DDA0EF1B80 (car_id_id), INDEX IDX_89DE39DD9749932E (employee_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE reviews (id INT AUTO_INCREMENT NOT NULL, client_id_id INT DEFAULT NULL, car_id_id INT DEFAULT NULL, rating INT NOT NULL, comment LONGTEXT NOT NULL, date DATE NOT NULL, INDEX IDX_6970EB0FDC2902E0 (client_id_id), INDEX IDX_6970EB0FA0EF1B80 (car_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE cars ADD CONSTRAINT FK_95C71D14C54C8C93 FOREIGN KEY (type_id) REFERENCES car_types (id)');
        $this->addSql('ALTER TABLE cars ADD CONSTRAINT FK_95C71D14DCD6CC49 FOREIGN KEY (branch_id) REFERENCES branches (id)');
        $this->addSql('ALTER TABLE employees ADD CONSTRAINT FK_BA82C30011F59C00 FOREIGN KEY (branch_id_id) REFERENCES branches (id)');
        $this->addSql('ALTER TABLE fines ADD CONSTRAINT FK_5B194379E3A6CE1 FOREIGN KEY (rent_id_id) REFERENCES rents (id)');
        $this->addSql('ALTER TABLE insurances ADD CONSTRAINT FK_6400CC1FA0EF1B80 FOREIGN KEY (car_id_id) REFERENCES cars (id)');
        $this->addSql('ALTER TABLE maintenance_records ADD CONSTRAINT FK_E56B1DD4A0EF1B80 FOREIGN KEY (car_id_id) REFERENCES cars (id)');
        $this->addSql('ALTER TABLE payments ADD CONSTRAINT FK_65D29B329E3A6CE1 FOREIGN KEY (rent_id_id) REFERENCES rents (id)');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DDDC2902E0 FOREIGN KEY (client_id_id) REFERENCES clients (id)');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DDA0EF1B80 FOREIGN KEY (car_id_id) REFERENCES cars (id)');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DD9749932E FOREIGN KEY (employee_id_id) REFERENCES employees (id)');
        $this->addSql('ALTER TABLE reviews ADD CONSTRAINT FK_6970EB0FDC2902E0 FOREIGN KEY (client_id_id) REFERENCES clients (id)');
        $this->addSql('ALTER TABLE reviews ADD CONSTRAINT FK_6970EB0FA0EF1B80 FOREIGN KEY (car_id_id) REFERENCES cars (id)');
        $this->addSql('ALTER TABLE insurance DROP FOREIGN KEY FK_640EAF4CA0EF1B80');
        $this->addSql('ALTER TABLE fine DROP FOREIGN KEY FK_BEA954929E3A6CE1');
        $this->addSql('ALTER TABLE car DROP FOREIGN KEY FK_773DE69DC54C8C93');
        $this->addSql('ALTER TABLE car DROP FOREIGN KEY FK_773DE69DDCD6CC49');
        $this->addSql('ALTER TABLE review DROP FOREIGN KEY FK_794381C6A0EF1B80');
        $this->addSql('ALTER TABLE review DROP FOREIGN KEY FK_794381C6DC2902E0');
        $this->addSql('ALTER TABLE maintenance_record DROP FOREIGN KEY FK_B1C9A998A0EF1B80');
        $this->addSql('ALTER TABLE employee DROP FOREIGN KEY FK_5D9F75A111F59C00');
        $this->addSql('ALTER TABLE rent DROP FOREIGN KEY FK_2784DCC9749932E');
        $this->addSql('ALTER TABLE rent DROP FOREIGN KEY FK_2784DCCA0EF1B80');
        $this->addSql('ALTER TABLE rent DROP FOREIGN KEY FK_2784DCCDC2902E0');
        $this->addSql('ALTER TABLE payment DROP FOREIGN KEY FK_6D28840D9E3A6CE1');
        $this->addSql('DROP TABLE client');
        $this->addSql('DROP TABLE branch');
        $this->addSql('DROP TABLE insurance');
        $this->addSql('DROP TABLE fine');
        $this->addSql('DROP TABLE car');
        $this->addSql('DROP TABLE review');
        $this->addSql('DROP TABLE maintenance_record');
        $this->addSql('DROP TABLE employee');
        $this->addSql('DROP TABLE rent');
        $this->addSql('DROP TABLE payment');
        $this->addSql('DROP TABLE car_type');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE client (id INT AUTO_INCREMENT NOT NULL, last_name VARCHAR(50) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, phone VARCHAR(20) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, email VARCHAR(100) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, driver_license_number VARCHAR(50) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, registration_date DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('CREATE TABLE branch (id INT AUTO_INCREMENT NOT NULL, address VARCHAR(255) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, phone VARCHAR(20) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('CREATE TABLE insurance (id INT AUTO_INCREMENT NOT NULL, car_id_id INT DEFAULT NULL, company_name VARCHAR(100) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, policy_number VARCHAR(100) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, expiry_date DATE NOT NULL, UNIQUE INDEX UNIQ_640EAF4CA0EF1B80 (car_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('CREATE TABLE fine (id INT AUTO_INCREMENT NOT NULL, rent_id_id INT DEFAULT NULL, desctription LONGTEXT CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, amount NUMERIC(10, 0) NOT NULL, INDEX IDX_BEA954929E3A6CE1 (rent_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('CREATE TABLE car (id INT AUTO_INCREMENT NOT NULL, type_id INT NOT NULL, branch_id INT NOT NULL, brand VARCHAR(50) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, model VARCHAR(50) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, year INT NOT NULL, license_plate VARCHAR(20) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, status VARCHAR(255) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, daily_price NUMERIC(10, 2) NOT NULL, INDEX IDX_773DE69DC54C8C93 (type_id), INDEX IDX_773DE69DDCD6CC49 (branch_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('CREATE TABLE review (id INT AUTO_INCREMENT NOT NULL, client_id_id INT DEFAULT NULL, car_id_id INT DEFAULT NULL, rating INT NOT NULL, comment LONGTEXT CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, date DATE NOT NULL, INDEX IDX_794381C6DC2902E0 (client_id_id), INDEX IDX_794381C6A0EF1B80 (car_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('CREATE TABLE maintenance_record (id INT AUTO_INCREMENT NOT NULL, car_id_id INT DEFAULT NULL, date DATE NOT NULL, description VARCHAR(255) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, cost NUMERIC(10, 0) NOT NULL, INDEX IDX_B1C9A998A0EF1B80 (car_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('CREATE TABLE employee (id INT AUTO_INCREMENT NOT NULL, branch_id_id INT DEFAULT NULL, first_name VARCHAR(50) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, last_name VARCHAR(50) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, position VARCHAR(50) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, hire_date DATE NOT NULL, INDEX IDX_5D9F75A111F59C00 (branch_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('CREATE TABLE rent (id INT AUTO_INCREMENT NOT NULL, client_id_id INT DEFAULT NULL, car_id_id INT DEFAULT NULL, employee_id_id INT DEFAULT NULL, start_date DATE NOT NULL, end_date DATE NOT NULL, total_amount NUMERIC(10, 0) NOT NULL, status VARCHAR(255) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, INDEX IDX_2784DCCDC2902E0 (client_id_id), INDEX IDX_2784DCCA0EF1B80 (car_id_id), INDEX IDX_2784DCC9749932E (employee_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('CREATE TABLE payment (id INT AUTO_INCREMENT NOT NULL, rent_id_id INT DEFAULT NULL, payment_date DATE NOT NULL, amount NUMERIC(10, 0) NOT NULL, method VARCHAR(255) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, UNIQUE INDEX UNIQ_6D28840D9E3A6CE1 (rent_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('CREATE TABLE car_type (id INT AUTO_INCREMENT NOT NULL, name VARCHAR(50) CHARACTER SET utf8mb4 NOT NULL COLLATE `utf8mb4_unicode_ci`, PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB COMMENT = \'\' ');
        $this->addSql('ALTER TABLE insurance ADD CONSTRAINT FK_640EAF4CA0EF1B80 FOREIGN KEY (car_id_id) REFERENCES car (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE fine ADD CONSTRAINT FK_BEA954929E3A6CE1 FOREIGN KEY (rent_id_id) REFERENCES rent (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE car ADD CONSTRAINT FK_773DE69DC54C8C93 FOREIGN KEY (type_id) REFERENCES car_type (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE car ADD CONSTRAINT FK_773DE69DDCD6CC49 FOREIGN KEY (branch_id) REFERENCES branch (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE review ADD CONSTRAINT FK_794381C6A0EF1B80 FOREIGN KEY (car_id_id) REFERENCES car (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE review ADD CONSTRAINT FK_794381C6DC2902E0 FOREIGN KEY (client_id_id) REFERENCES client (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE maintenance_record ADD CONSTRAINT FK_B1C9A998A0EF1B80 FOREIGN KEY (car_id_id) REFERENCES car (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE employee ADD CONSTRAINT FK_5D9F75A111F59C00 FOREIGN KEY (branch_id_id) REFERENCES branch (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE rent ADD CONSTRAINT FK_2784DCC9749932E FOREIGN KEY (employee_id_id) REFERENCES employee (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE rent ADD CONSTRAINT FK_2784DCCA0EF1B80 FOREIGN KEY (car_id_id) REFERENCES car (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE rent ADD CONSTRAINT FK_2784DCCDC2902E0 FOREIGN KEY (client_id_id) REFERENCES client (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE payment ADD CONSTRAINT FK_6D28840D9E3A6CE1 FOREIGN KEY (rent_id_id) REFERENCES rent (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE cars DROP FOREIGN KEY FK_95C71D14C54C8C93');
        $this->addSql('ALTER TABLE cars DROP FOREIGN KEY FK_95C71D14DCD6CC49');
        $this->addSql('ALTER TABLE employees DROP FOREIGN KEY FK_BA82C30011F59C00');
        $this->addSql('ALTER TABLE fines DROP FOREIGN KEY FK_5B194379E3A6CE1');
        $this->addSql('ALTER TABLE insurances DROP FOREIGN KEY FK_6400CC1FA0EF1B80');
        $this->addSql('ALTER TABLE maintenance_records DROP FOREIGN KEY FK_E56B1DD4A0EF1B80');
        $this->addSql('ALTER TABLE payments DROP FOREIGN KEY FK_65D29B329E3A6CE1');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DDDC2902E0');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DDA0EF1B80');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DD9749932E');
        $this->addSql('ALTER TABLE reviews DROP FOREIGN KEY FK_6970EB0FDC2902E0');
        $this->addSql('ALTER TABLE reviews DROP FOREIGN KEY FK_6970EB0FA0EF1B80');
        $this->addSql('DROP TABLE branches');
        $this->addSql('DROP TABLE car_types');
        $this->addSql('DROP TABLE cars');
        $this->addSql('DROP TABLE clients');
        $this->addSql('DROP TABLE employees');
        $this->addSql('DROP TABLE fines');
        $this->addSql('DROP TABLE insurances');
        $this->addSql('DROP TABLE maintenance_records');
        $this->addSql('DROP TABLE payments');
        $this->addSql('DROP TABLE rents');
        $this->addSql('DROP TABLE reviews');
    }
}
