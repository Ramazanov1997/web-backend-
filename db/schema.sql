CREATE TABLE IF NOT EXISTS style_categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(50) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE IF NOT EXISTS text_styles (
    id          SERIAL PRIMARY KEY,
    title       VARCHAR(100) NOT NULL,
    font_family VARCHAR(100) NOT NULL,
    font_size   INTEGER NOT NULL CHECK (font_size BETWEEN 1 AND 200),
    color       VARCHAR(7) NOT NULL DEFAULT '#000000' CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
    category_id INTEGER NOT NULL REFERENCES style_categories(id) ON DELETE RESTRICT
);

INSERT INTO style_categories (name, description) VALUES
    ('Headings', 'Large text used for titles and section headers'),
    ('Body', 'Regular text used for paragraphs'),
    ('Quotes', 'Text used for citations and highlighted statements')
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS contact_messages (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(255) NOT NULL,
    message    TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
