# Database setup script for PostgreSQL
# Run this script to create the database and tables

# 1. Create database (run as postgres superuser)
CREATE DATABASE document_analyzer;

# 2. Create user for the application (optional, can use postgres user)
CREATE USER doc_analyzer_user WITH PASSWORD 'your_secure_password_here';

# 3. Grant privileges
GRANT ALL PRIVILEGES ON DATABASE document_analyzer TO doc_analyzer_user;

# 4. Connect to the document_analyzer database
\c document_analyzer;

# 5. Grant schema privileges
GRANT ALL ON SCHEMA public TO doc_analyzer_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO doc_analyzer_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO doc_analyzer_user;

# Note: The application will automatically create tables when it starts up
# using the initializeTables() function in database.ts