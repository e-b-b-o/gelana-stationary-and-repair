-- 002_add_product_translations.sql
-- Add multilingual support to the database

-- Product translations table
CREATE TABLE IF NOT EXISTS product_translations (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    locale VARCHAR(10) NOT NULL,      -- 'en', 'am', 'om'
    name VARCHAR NOT NULL,
    description TEXT,
    UNIQUE (product_id, locale)
);

-- Category translations table
CREATE TABLE IF NOT EXISTS category_translations (
    id SERIAL PRIMARY KEY,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    locale VARCHAR(10) NOT NULL,
    name VARCHAR(100) NOT NULL,
    UNIQUE (category_id, locale)
);

-- Review translations (user-submitted; store original + translated)
CREATE TABLE IF NOT EXISTS review_translations (
    id SERIAL PRIMARY KEY,
    review_id INTEGER NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    locale VARCHAR(10) NOT NULL,
    comment TEXT,
    UNIQUE (review_id, locale)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_product_translations_product ON product_translations(product_id);
CREATE INDEX IF NOT EXISTS idx_category_translations_category ON category_translations(category_id);
CREATE INDEX IF NOT EXISTS idx_review_translations_review ON review_translations(review_id);

-- Migrate existing data to EN locale
INSERT INTO product_translations (product_id, locale, name, description)
SELECT id, 'en', name, description FROM products
ON CONFLICT (product_id, locale) DO NOTHING;

INSERT INTO category_translations (category_id, locale, name)
SELECT id, 'en', name FROM categories
ON CONFLICT (category_id, locale) DO NOTHING;

