import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });
const developmentDatabaseUrl = process.env.DATABASE_URL;

// test configuration
dotenv.config({
    path: path.resolve(__dirname, '../.env.test'),
    override: true,
});

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) {
    throw new Error('TEST_DATABASE_URL is not configured');
}
if (
    developmentDatabaseUrl &&
    new URL(developmentDatabaseUrl).pathname ===
    new URL(testDatabaseUrl).pathname
) {
    throw new Error('Integration tests cannot use the development database');
}
process.env.DATABASE_URL = testDatabaseUrl;