<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20251109173244 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE insurances DROP FOREIGN KEY FK_6400CC1FA0EF1B80');
        $this->addSql('DROP INDEX UNIQ_6400CC1FA0EF1B80 ON insurances');
        $this->addSql('ALTER TABLE insurances ADD car_id INT NOT NULL, DROP car_id_id');
        $this->addSql('ALTER TABLE insurances ADD CONSTRAINT FK_6400CC1FC3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_6400CC1FC3C6F69F ON insurances (car_id)');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DD9749932E');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DDA0EF1B80');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DDDC2902E0');
        $this->addSql('DROP INDEX IDX_89DE39DDDC2902E0 ON rents');
        $this->addSql('DROP INDEX IDX_89DE39DDA0EF1B80 ON rents');
        $this->addSql('DROP INDEX IDX_89DE39DD9749932E ON rents');
        $this->addSql('ALTER TABLE rents ADD client_id INT NOT NULL, ADD car_id INT NOT NULL, ADD employee_id INT NOT NULL, DROP client_id_id, DROP car_id_id, DROP employee_id_id');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DD19EB6921 FOREIGN KEY (client_id) REFERENCES clients (id)');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DDC3C6F69F FOREIGN KEY (car_id) REFERENCES cars (id)');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DD8C03F15C FOREIGN KEY (employee_id) REFERENCES employees (id)');
        $this->addSql('CREATE INDEX IDX_89DE39DD19EB6921 ON rents (client_id)');
        $this->addSql('CREATE INDEX IDX_89DE39DDC3C6F69F ON rents (car_id)');
        $this->addSql('CREATE INDEX IDX_89DE39DD8C03F15C ON rents (employee_id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DD19EB6921');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DDC3C6F69F');
        $this->addSql('ALTER TABLE rents DROP FOREIGN KEY FK_89DE39DD8C03F15C');
        $this->addSql('DROP INDEX IDX_89DE39DD19EB6921 ON rents');
        $this->addSql('DROP INDEX IDX_89DE39DDC3C6F69F ON rents');
        $this->addSql('DROP INDEX IDX_89DE39DD8C03F15C ON rents');
        $this->addSql('ALTER TABLE rents ADD client_id_id INT DEFAULT NULL, ADD car_id_id INT DEFAULT NULL, ADD employee_id_id INT DEFAULT NULL, DROP client_id, DROP car_id, DROP employee_id');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DD9749932E FOREIGN KEY (employee_id_id) REFERENCES employees (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DDA0EF1B80 FOREIGN KEY (car_id_id) REFERENCES cars (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE rents ADD CONSTRAINT FK_89DE39DDDC2902E0 FOREIGN KEY (client_id_id) REFERENCES clients (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('CREATE INDEX IDX_89DE39DDDC2902E0 ON rents (client_id_id)');
        $this->addSql('CREATE INDEX IDX_89DE39DDA0EF1B80 ON rents (car_id_id)');
        $this->addSql('CREATE INDEX IDX_89DE39DD9749932E ON rents (employee_id_id)');
        $this->addSql('ALTER TABLE insurances DROP FOREIGN KEY FK_6400CC1FC3C6F69F');
        $this->addSql('DROP INDEX UNIQ_6400CC1FC3C6F69F ON insurances');
        $this->addSql('ALTER TABLE insurances ADD car_id_id INT DEFAULT NULL, DROP car_id');
        $this->addSql('ALTER TABLE insurances ADD CONSTRAINT FK_6400CC1FA0EF1B80 FOREIGN KEY (car_id_id) REFERENCES cars (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_6400CC1FA0EF1B80 ON insurances (car_id_id)');
    }
}
