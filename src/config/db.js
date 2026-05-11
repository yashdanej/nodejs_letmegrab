import mysql from 'mysql2/promise'
import { ENV } from '../utils/env.js';

const db = mysql.createPool({
    host: ENV.DB_HOST,
    user: ENV.DB_USER,
    password: ENV.DB_PASSWORD,
    database: ENV.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
})

export default db;