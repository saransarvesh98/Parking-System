
CREATE DATABASE IF NOT EXISTS smart_parking;
USE smart_parking;


CREATE TABLE users(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(100),
    role VARCHAR(20) DEFAULT 'USER'
);

INSERT INTO users(name,email,password,role)
VALUES('Admin','admin@parking.com','admin123','ADMIN');


CREATE TABLE parking_slot(
    slot VARCHAR(10) PRIMARY KEY,
    status VARCHAR(20) DEFAULT 'Available'
);


INSERT INTO parking_slot(slot,status) VALUES
('A1','Available'),('A2','Available'),('A3','Available'),('A4','Available'),
('B1','Available'),('B2','Available'),('B3','Available'),('B4','Available'),
('C1','Available'),('C2','Available'),('C3','Available'),('C4','Available');


CREATE TABLE booking(
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    slot VARCHAR(10),
    booking_time DATETIME,
    status VARCHAR(20),

    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (slot) REFERENCES parking_slot(slot)
);


SET GLOBAL event_scheduler = ON;


DELIMITER $$

CREATE EVENT release_reserved_slots
ON SCHEDULE EVERY 10 SECOND
DO
BEGIN

    UPDATE parking_slot ps
    JOIN booking b ON ps.slot = b.slot
    SET ps.status='Available'
    WHERE ps.status='Reserved'
    AND b.status='Reserved'
    AND b.booking_time < NOW() - INTERVAL 1 MINUTE;

    UPDATE booking
    SET status='Expired'
    WHERE status='Reserved'
    AND booking_time < NOW() - INTERVAL 1 MINUTE;

END $$

DELIMITER ;
