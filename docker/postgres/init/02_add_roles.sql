-- Migration: Add role column to users table
-- Date: 2026-04-03

-- Add role column (default 'WAREHOUSE' for existing users)
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) NOT NULL DEFAULT 'Склад';

-- Create roles reference table (optional, for documentation)
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert all available roles
INSERT INTO roles (name, display_name, description) VALUES
    ('Developer', 'Developer (Admin)', 'Полный доступ ко всем функциям системы'),
    ('Склад', 'Склад', 'Управление складом и запасами'),
    ('Транспорт', 'Транспорт', 'Логистика и транспорт'),
    ('Технический директор', 'Технический директор', 'Техническое управление'),
    ('ПТС', 'ПТС', 'Производственно-технический отдел'),
    ('Проектировщик', 'Проектировщик', 'Проектирование и чертежи'),
    ('Президент компании', 'Президент компании', 'Высшее руководство'),
    ('Секретарь', 'Секретарь', 'Административная поддержка'),
    ('Юридический отдел', 'Юридический отдел', 'Правовые вопросы'),
    ('Отдел охраны труда', 'Отдел охраны труда', 'Охрана труда и безопасность'),
    ('Бухгалтерия', 'Бухгалтерия', 'Финансовый учет'),
    ('Отдел кадров', 'Отдел кадров', 'Управление персоналом'),
    ('Отдел руководителей физ.охраной', 'Отдел руководителей физ.охраной', 'Физическая охрана'),
    ('Диспетчера', 'Диспетчера', 'Диспетчерское управление'),
    ('Руководитель ЕДС', 'Руководитель ЕДС', 'Единая диспетчерская служба'),
    ('Отдел маркетинга', 'Отдел маркетинга', 'Маркетинг и реклама'),
    ('Системное администрирование', 'Системное администрирование', 'IT инфраструктура'),
    ('Сервисная служба', 'Сервисная служба', 'Обслуживание и поддержка'),
    ('Руководитель сервисной службы', 'Руководитель сервисной службы', 'Управление сервисной службой')
ON CONFLICT (name) DO NOTHING;

-- Update admin user role (legacy)
UPDATE users SET role = 'Developer' WHERE email = 'admin@arise.com';

-- Index for role lookups
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Create main admin user (Developer)
-- Login: Developer@RADONEZH.DEV
-- Password: Qweasd123++!
INSERT INTO users (id, email, username, password_hash, role, is_verified, is_active)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'Developer@RADONEZH.DEV',
    'Developer',
    '$2b$12$OPY8kTxDmHgR7R63HGa9LeaVkqGLoz0iMtmFw3ihvTJuRwT99Pj/e',
    'Developer',
    TRUE,
    TRUE
) ON CONFLICT (email) DO NOTHING;
