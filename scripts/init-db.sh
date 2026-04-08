#!/bin/bash
set -e

# HCU Platform Database Initialization Script
# This script runs automatically when the PostgreSQL container starts for the first time

echo "==== HCU Platform Database Initialization ===="
echo "Initializing database: $POSTGRES_DB"

# Create extensions
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    -- Create required extensions
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;
    CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA public;
    CREATE EXTENSION IF NOT EXISTS "pg_trgm" WITH SCHEMA public;
    CREATE EXTENSION IF NOT EXISTS "btree_gin" WITH SCHEMA public;
    CREATE EXTENSION IF NOT EXISTS "btree_gist" WITH SCHEMA public;

    -- Create HCU schema
    CREATE SCHEMA IF NOT EXISTS hcu;
    GRANT USAGE ON SCHEMA hcu TO "$POSTGRES_USER";
    GRANT CREATE ON SCHEMA hcu TO "$POSTGRES_USER";

    -- Set search path
    ALTER ROLE "$POSTGRES_USER" SET search_path = hcu, public;

    -- Create base tables
    CREATE TABLE IF NOT EXISTS hcu.users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email VARCHAR(255) UNIQUE NOT NULL,
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(255),
        last_name VARCHAR(255),
        is_active BOOLEAN DEFAULT true,
        is_verified BOOLEAN DEFAULT false,
        verification_token VARCHAR(255),
        verification_token_expires_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP
    );

    CREATE INDEX idx_users_email ON hcu.users(email);
    CREATE INDEX idx_users_username ON hcu.users(username);

    CREATE TABLE IF NOT EXISTS hcu.carbon_credits (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        project_id UUID NOT NULL,
        certification_number VARCHAR(255) UNIQUE NOT NULL,
        credit_type VARCHAR(100) NOT NULL,
        quantity DECIMAL(18, 8) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        verified_by UUID,
        verified_at TIMESTAMP,
        created_by UUID NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP,
        FOREIGN KEY (verified_by) REFERENCES hcu.users(id),
        FOREIGN KEY (created_by) REFERENCES hcu.users(id)
    );

    CREATE INDEX idx_credits_project_id ON hcu.carbon_credits(project_id);
    CREATE INDEX idx_credits_status ON hcu.carbon_credits(status);
    CREATE INDEX idx_credits_certification_number ON hcu.carbon_credits(certification_number);

    CREATE TABLE IF NOT EXISTS hcu.audit_logs (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        entity_type VARCHAR(100) NOT NULL,
        entity_id UUID NOT NULL,
        action VARCHAR(50) NOT NULL,
        changes JSONB,
        user_id UUID NOT NULL,
        ip_address INET,
        user_agent TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES hcu.users(id)
    );

    CREATE INDEX idx_audit_logs_entity ON hcu.audit_logs(entity_type, entity_id);
    CREATE INDEX idx_audit_logs_user_id ON hcu.audit_logs(user_id);
    CREATE INDEX idx_audit_logs_created_at ON hcu.audit_logs(created_at);

    -- Create function for updating updated_at timestamp
    CREATE OR REPLACE FUNCTION hcu.update_updated_at_column()
    RETURNS TRIGGER AS \$\$
    BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
    END;
    \$\$ language 'plpgsql';

    -- Create triggers for updated_at
    DROP TRIGGER IF EXISTS update_users_updated_at ON hcu.users;
    CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON hcu.users
        FOR EACH ROW EXECUTE FUNCTION hcu.update_updated_at_column();

    DROP TRIGGER IF EXISTS update_credits_updated_at ON hcu.carbon_credits;
    CREATE TRIGGER update_credits_updated_at BEFORE UPDATE ON hcu.carbon_credits
        FOR EACH ROW EXECUTE FUNCTION hcu.update_updated_at_column();

    -- Grant permissions
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA hcu TO "$POSTGRES_USER";
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA hcu TO "$POSTGRES_USER";
    GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA hcu TO "$POSTGRES_USER";

    -- Create role for read-only access (for analytics/reporting)
    CREATE ROLE hcu_readonly WITH NOINHERIT;
    GRANT CONNECT ON DATABASE "$POSTGRES_DB" TO hcu_readonly;
    GRANT USAGE ON SCHEMA hcu TO hcu_readonly;
    GRANT SELECT ON ALL TABLES IN SCHEMA hcu TO hcu_readonly;

    COMMIT;
EOSQL

echo "==== Seeding initial data ===="

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    SET search_path = hcu, public;

    -- Insert default admin user (password: admin@hcu123 - CHANGE IN PRODUCTION)
    INSERT INTO hcu.users (email, username, password_hash, first_name, last_name, is_active, is_verified)
    VALUES (
        'admin@hcu-registry.hu',
        'admin',
        '\$2b\$12\$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5YmMxSUaIjy7K',
        'System',
        'Administrator',
        true,
        true
    )
    ON CONFLICT (email) DO NOTHING;

    -- Insert demo user (password: demo@hcu123 - CHANGE IN PRODUCTION)
    INSERT INTO hcu.users (email, username, password_hash, first_name, last_name, is_active, is_verified)
    VALUES (
        'demo@hcu-registry.hu',
        'demo',
        '\$2b\$12\$7JZ.2QzJ4ZvZKrJqQrJ2reVxBGKrVmD9H5VqF2ySvJp6cU.gKIgde',
        'Demo',
        'User',
        true,
        true
    )
    ON CONFLICT (email) DO NOTHING;

    COMMIT;
EOSQL

echo "==== Database initialization completed ===="
