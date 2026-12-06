
-- ==========================================
-- WhaleDB Database Initialization
-- ==========================================

-- Enable query statistics extension.
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Enable UUID generation.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create a schema for platform-specific
-- initialization metadata if required.
CREATE SCHEMA IF NOT EXISTS whaledb;

-- Basic database initialization metadata.
CREATE TABLE IF NOT EXISTS whaledb.instance_info (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    initialized_at TIMESTAMPTZ DEFAULT NOW(),
    postgres_version TEXT DEFAULT version()
);

INSERT INTO whaledb.instance_info DEFAULT VALUES;