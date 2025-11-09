<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20251109142743 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE branch (id INT AUTO_INCREMENT NOT NULL, address VARCHAR(255) NOT NULL, phone VARCHAR(20) NOT NULL, PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE car (id INT AUTO_INCREMENT NOT NULL, type_id INT NOT NULL, branch_id INT NOT NULL, brand VARCHAR(50) NOT NULL, model VARCHAR(50) NOT NULL, year INT NOT NULL, license_plate VARCHAR(20) NOT NULL, status VARCHAR(255) NOT NULL, daily_price NUMERIC(10, 2) NOT NULL, INDEX IDX_773DE69DC54C8C93 (type_id), INDEX IDX_773DE69DDCD6CC49 (branch_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE car_type (id INT AUTO_INCREMENT NOT NULL, name VARCHAR(50) NOT NULL, PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE client (id INT AUTO_INCREMENT NOT NULL, last_name VARCHAR(50) NOT NULL, phone VARCHAR(20) NOT NULL, email VARCHAR(100) NOT NULL, driver_license_number VARCHAR(50) NOT NULL, registration_date DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE employee (id INT AUTO_INCREMENT NOT NULL, branch_id_id INT DEFAULT NULL, first_name VARCHAR(50) NOT NULL, last_name VARCHAR(50) NOT NULL, position VARCHAR(50) NOT NULL, hire_date DATE NOT NULL, INDEX IDX_5D9F75A111F59C00 (branch_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE fine (id INT AUTO_INCREMENT NOT NULL, rent_id_id INT DEFAULT NULL, desctription LONGTEXT NOT NULL, amount NUMERIC(10, 0) NOT NULL, INDEX IDX_BEA954929E3A6CE1 (rent_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE insurance (id INT AUTO_INCREMENT NOT NULL, car_id_id INT DEFAULT NULL, company_name VARCHAR(100) NOT NULL, policy_number VARCHAR(100) NOT NULL, expiry_date DATE NOT NULL, UNIQUE INDEX UNIQ_640EAF4CA0EF1B80 (car_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE maintenance_record (id INT AUTO_INCREMENT NOT NULL, car_id_id INT DEFAULT NULL, date DATE NOT NULL, description VARCHAR(255) NOT NULL, cost NUMERIC(10, 0) NOT NULL, INDEX IDX_B1C9A998A0EF1B80 (car_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE payment (id INT AUTO_INCREMENT NOT NULL, rent_id_id INT DEFAULT NULL, payment_date DATE NOT NULL, amount NUMERIC(10, 0) NOT NULL, method VARCHAR(255) NOT NULL, UNIQUE INDEX UNIQ_6D28840D9E3A6CE1 (rent_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE rent (id INT AUTO_INCREMENT NOT NULL, client_id_id INT DEFAULT NULL, car_id_id INT DEFAULT NULL, employee_id_id INT DEFAULT NULL, start_date DATE NOT NULL, end_date DATE NOT NULL, total_amount NUMERIC(10, 0) NOT NULL, status VARCHAR(255) NOT NULL, INDEX IDX_2784DCCDC2902E0 (client_id_id), INDEX IDX_2784DCCA0EF1B80 (car_id_id), INDEX IDX_2784DCC9749932E (employee_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE review (id INT AUTO_INCREMENT NOT NULL, client_id_id INT DEFAULT NULL, car_id_id INT DEFAULT NULL, rating INT NOT NULL, comment LONGTEXT NOT NULL, date DATE NOT NULL, INDEX IDX_794381C6DC2902E0 (client_id_id), INDEX IDX_794381C6A0EF1B80 (car_id_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE messenger_messages (id BIGINT AUTO_INCREMENT NOT NULL, body LONGTEXT NOT NULL, headers LONGTEXT NOT NULL, queue_name VARCHAR(190) NOT NULL, created_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', available_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', delivered_at DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\', INDEX IDX_75EA56E0FB7336F0 (queue_name), INDEX IDX_75EA56E0E3BD61CE (available_at), INDEX IDX_75EA56E016BA31DB (delivered_at), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE car ADD CONSTRAINT FK_773DE69DC54C8C93 FOREIGN KEY (type_id) REFERENCES car_type (id)');
        $this->addSql('ALTER TABLE car ADD CONSTRAINT FK_773DE69DDCD6CC49 FOREIGN KEY (branch_id) REFERENCES branch (id)');
        $this->addSql('ALTER TABLE employee ADD CONSTRAINT FK_5D9F75A111F59C00 FOREIGN KEY (branch_id_id) REFERENCES branch (id)');
        $this->addSql('ALTER TABLE fine ADD CONSTRAINT FK_BEA954929E3A6CE1 FOREIGN KEY (rent_id_id) REFERENCES rent (id)');
        $this->addSql('ALTER TABLE insurance ADD CONSTRAINT FK_640EAF4CA0EF1B80 FOREIGN KEY (car_id_id) REFERENCES car (id)');
        $this->addSql('ALTER TABLE maintenance_record ADD CONSTRAINT FK_B1C9A998A0EF1B80 FOREIGN KEY (car_id_id) REFERENCES car (id)');
        $this->addSql('ALTER TABLE payment ADD CONSTRAINT FK_6D28840D9E3A6CE1 FOREIGN KEY (rent_id_id) REFERENCES rent (id)');
        $this->addSql('ALTER TABLE rent ADD CONSTRAINT FK_2784DCCDC2902E0 FOREIGN KEY (client_id_id) REFERENCES client (id)');
        $this->addSql('ALTER TABLE rent ADD CONSTRAINT FK_2784DCCA0EF1B80 FOREIGN KEY (car_id_id) REFERENCES car (id)');
        $this->addSql('ALTER TABLE rent ADD CONSTRAINT FK_2784DCC9749932E FOREIGN KEY (employee_id_id) REFERENCES employee (id)');
        $this->addSql('ALTER TABLE review ADD CONSTRAINT FK_794381C6DC2902E0 FOREIGN KEY (client_id_id) REFERENCES client (id)');
        $this->addSql('ALTER TABLE review ADD CONSTRAINT FK_794381C6A0EF1B80 FOREIGN KEY (car_id_id) REFERENCES car (id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE car DROP FOREIGN KEY FK_773DE69DC54C8C93');
        $this->addSql('ALTER TABLE car DROP FOREIGN KEY FK_773DE69DDCD6CC49');
        $this->addSql('ALTER TABLE employee DROP FOREIGN KEY FK_5D9F75A111F59C00');
        $this->addSql('ALTER TABLE fine DROP FOREIGN KEY FK_BEA954929E3A6CE1');
        $this->addSql('ALTER TABLE insurance DROP FOREIGN KEY FK_640EAF4CA0EF1B80');
        $this->addSql('ALTER TABLE maintenance_record DROP FOREIGN KEY FK_B1C9A998A0EF1B80');
        $this->addSql('ALTER TABLE payment DROP FOREIGN KEY FK_6D28840D9E3A6CE1');
        $this->addSql('ALTER TABLE rent DROP FOREIGN KEY FK_2784DCCDC2902E0');
        $this->addSql('ALTER TABLE rent DROP FOREIGN KEY FK_2784DCCA0EF1B80');
        $this->addSql('ALTER TABLE rent DROP FOREIGN KEY FK_2784DCC9749932E');
        $this->addSql('ALTER TABLE review DROP FOREIGN KEY FK_794381C6DC2902E0');
        $this->addSql('ALTER TABLE review DROP FOREIGN KEY FK_794381C6A0EF1B80');
        $this->addSql('DROP TABLE branch');
        $this->addSql('DROP TABLE car');
        $this->addSql('DROP TABLE car_type');
        $this->addSql('DROP TABLE client');
        $this->addSql('DROP TABLE employee');
        $this->addSql('DROP TABLE fine');
        $this->addSql('DROP TABLE insurance');
        $this->addSql('DROP TABLE maintenance_record');
        $this->addSql('DROP TABLE payment');
        $this->addSql('DROP TABLE rent');
        $this->addSql('DROP TABLE review');
        $this->addSql('DROP TABLE messenger_messages');
    }
}
