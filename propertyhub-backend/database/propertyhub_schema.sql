-- =========================================================
-- PropertyHub Database Setup Script (PostgreSQL)
-- =========================================================
-- NOTE: Hibernate (spring.jpa.hibernate.ddl-auto=update) will create
-- and update these tables automatically when the app starts.
-- This script is provided as a REFERENCE of the resulting schema,
-- and to let you create the database itself and seed an admin user.
-- =========================================================

-- 1. Create the database (run this once, outside the app)
-- CREATE DATABASE propertyhub;

-- Connect to propertyhub before running the rest:
-- \c propertyhub

-- =========================================================
-- 2. Reference schema (Hibernate creates this automatically)
-- =========================================================

CREATE TABLE IF NOT EXISTS users (
    id                      BIGSERIAL PRIMARY KEY,
    name                    VARCHAR(255) NOT NULL,
    email                   VARCHAR(255) NOT NULL UNIQUE,
    password                VARCHAR(255) NOT NULL,
    phone_number            VARCHAR(20),
    whatsapp_number         VARCHAR(20),
    role                    VARCHAR(20) NOT NULL CHECK (role IN ('BUYER','SELLER','ADMIN')),
    show_phone_publicly     BOOLEAN DEFAULT TRUE,
    allow_whatsapp_contact  BOOLEAN DEFAULT TRUE,
    allow_enquiries         BOOLEAN DEFAULT TRUE,
    created_at              TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS properties (
    id                  BIGSERIAL PRIMARY KEY,
    title               VARCHAR(255) NOT NULL,
    description         VARCHAR(3000),
    price               NUMERIC(15,2) NOT NULL,
    location            VARCHAR(255),
    city                VARCHAR(100),
    state               VARCHAR(100),
    property_type       VARCHAR(20) NOT NULL CHECK (property_type IN
                            ('HOUSE','APARTMENT','FLAT','VILLA','COMMERCIAL','PLOT','LAND')),
    area                DOUBLE PRECISION,
    bedrooms            INTEGER,
    bathrooms           INTEGER,
    land_type           VARCHAR(20) CHECK (land_type IN ('AGRICULTURAL','RESIDENTIAL','COMMERCIAL')),
    plot_size           DOUBLE PRECISION,
    area_unit           VARCHAR(10) CHECK (area_unit IN ('SQFT','SQM','ACRE')),
    location_details    VARCHAR(500),
    seller_id           BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    property_status     VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (property_status IN
                            ('PENDING','APPROVED','REJECTED','SOLD')),
    created_at          TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS property_images (
    property_id     BIGINT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    image_url       VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS favorites (
    id              BIGSERIAL PRIMARY KEY,
    buyer_id        BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    property_id     BIGINT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    created_at      TIMESTAMP NOT NULL DEFAULT now(),
    UNIQUE (buyer_id, property_id)
);

CREATE TABLE IF NOT EXISTS enquiries (
    id              BIGSERIAL PRIMARY KEY,
    property_id     BIGINT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    buyer_id        BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    seller_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message         VARCHAR(2000) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW','RESPONDED','CLOSED')),
    created_at      TIMESTAMP NOT NULL DEFAULT now()
);

-- Helpful indexes for search/filter performance
CREATE INDEX IF NOT EXISTS idx_properties_city ON properties(city);
CREATE INDEX IF NOT EXISTS idx_properties_type ON properties(property_type);
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(property_status);
CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(price);
CREATE INDEX IF NOT EXISTS idx_enquiries_seller ON enquiries(seller_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_buyer ON enquiries(buyer_id);

-- =========================================================
-- 3. Seed an admin user (optional)
-- =========================================================
-- The password hash below is a BCrypt hash for the plaintext password: Admin@123
-- Generate your own with any BCrypt tool if you want a different password.
INSERT INTO users (name, email, password, role, created_at)
VALUES (
    'Admin',
    'admin@propertyhub.com',
    '$2a$10$7EqJtq98hPqEX7fNZaFWoOa2Iix3.wS8UvJ7f7q1E5r8nZ8g6oW1G',
    'ADMIN',
    now()
)
ON CONFLICT (email) DO NOTHING;
