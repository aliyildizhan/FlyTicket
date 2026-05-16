-- --------------------------------------------------------
-- FlyTicket Database Schema & Sample Data Export
-- Course: CENG-3502
-- --------------------------------------------------------

CREATE DATABASE IF NOT EXISTS flyticket;
USE flyticket;

-- --------------------------------------------------------
-- Table Structure: Admin
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS Admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL -- Stores bcrypt hash
);

-- Insert default admin
INSERT IGNORE INTO Admin (username, password) 
VALUES ('admin', '$2b$10$ldep4cgMPWumXDsuFaz89.OHyswgvaZqGUKgQ3rY0/vSf/rNHlpmu');

-- --------------------------------------------------------
-- Table Structure: City
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS City (
    city_id VARCHAR(10) PRIMARY KEY, -- Turkish plate codes (01-81)
    city_name VARCHAR(100) NOT NULL
);

-- Insert a sample of cities (You have all 81 in your live DB!)
INSERT IGNORE INTO City (city_id, city_name) VALUES
('01', 'Adana'), ('02', 'Adıyaman'), ('03', 'Afyonkarahisar'), ('04', 'Ağrı'), ('05', 'Amasya'),
('06', 'Ankara'), ('07', 'Antalya'), ('08', 'Artvin'), ('09', 'Aydın'), ('10', 'Balıkesir'),
('11', 'Bilecik'), ('12', 'Bingöl'), ('13', 'Bitlis'), ('14', 'Bolu'), ('15', 'Burdur'),
('16', 'Bursa'), ('17', 'Çanakkale'), ('18', 'Çankırı'), ('19', 'Çorum'), ('20', 'Denizli'),
('21', 'Diyarbakır'), ('22', 'Edirne'), ('23', 'Elazığ'), ('24', 'Erzincan'), ('25', 'Erzurum'),
('26', 'Eskişehir'), ('27', 'Gaziantep'), ('28', 'Giresun'), ('29', 'Gümüşhane'), ('30', 'Hakkari'),
('31', 'Hatay'), ('32', 'Isparta'), ('33', 'Mersin'), ('34', 'Istanbul'), ('35', 'Izmir'),
('36', 'Kars'), ('37', 'Kastamonu'), ('38', 'Kayseri'), ('39', 'Kırklareli'), ('40', 'Kırşehir'),
('41', 'Kocaeli'), ('42', 'Konya'), ('43', 'Kütahya'), ('44', 'Malatya'), ('45', 'Manisa'),
('46', 'Kahramanmaraş'), ('47', 'Mardin'), ('48', 'Muğla'), ('49', 'Muş'), ('50', 'Nevşehir'),
('51', 'Niğde'), ('52', 'Ordu'), ('53', 'Rize'), ('54', 'Sakarya'), ('55', 'Samsun'),
('56', 'Siirt'), ('57', 'Sinop'), ('58', 'Sivas'), ('59', 'Tekirdağ'), ('60', 'Tokat'),
('61', 'Trabzon'), ('62', 'Tunceli'), ('63', 'Şanlıurfa'), ('64', 'Uşak'), ('65', 'Van'),
('66', 'Yozgat'), ('67', 'Zonguldak'), ('68', 'Aksaray'), ('69', 'Bayburt'), ('70', 'Karaman'),
('71', 'Kırıkkale'), ('72', 'Batman'), ('73', 'Şırnak'), ('74', 'Bartın'), ('75', 'Ardahan'),
('76', 'Iğdır'), ('77', 'Yalova'), ('78', 'Karabük'), ('79', 'Kilis'), ('80', 'Osmaniye'),
('81', 'Düzce');

-- --------------------------------------------------------
-- Table Structure: Flight
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS Flight (
    flight_id VARCHAR(20) PRIMARY KEY,
    from_city VARCHAR(10) NOT NULL,
    to_city VARCHAR(10) NOT NULL,
    departure_time DATETIME NOT NULL,
    arrival_time DATETIME NOT NULL,
    price VARCHAR(50) NOT NULL,
    seats_total INT NOT NULL,
    seats_available INT NOT NULL,
    FOREIGN KEY (from_city) REFERENCES City(city_id),
    FOREIGN KEY (to_city) REFERENCES City(city_id)
);

-- --------------------------------------------------------
-- Table Structure: Ticket
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS Ticket (
    ticket_id VARCHAR(20) PRIMARY KEY,
    passenger_name VARCHAR(100) NOT NULL,
    passenger_surname VARCHAR(100) NOT NULL,
    passenger_email VARCHAR(150) NOT NULL,
    flight_id VARCHAR(20) NOT NULL,
    seat_number VARCHAR(10),
    FOREIGN KEY (flight_id) REFERENCES Flight(flight_id) ON DELETE CASCADE
);