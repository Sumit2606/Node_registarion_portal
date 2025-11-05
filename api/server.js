// api/submit-survey.js

const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');

// Initialize the Express app
const app = express();

// --- Database Configuration (Reads from Vercel Environment Variables) ---
const dbConfig = {
    // These must be set on Vercel's project settings
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    
    // Recommended settings for serverless environments
    waitForConnections: true, 
    connectionLimit: 10,
    queueLimit: 0
};

// Create a connection pool (ESSENTIAL for serverless)
const pool = mysql.createPool(dbConfig);

// Middleware to parse form data
app.use(bodyParser.urlencoded({ extended: true }));

// --- POST route to handle form submission ---
// Vercel routes this file to the '/api/submit-survey' endpoint. 
// Inside the file, the route is just '/' relative to the endpoint.
app.post('/', (req, res) => {
    // Retrieve form data from the request body
    const { name, email, age, role, recommend, comments } = req.body;
    
    // Handle the array of languages, converting it to a comma-separated string
    const languages = Array.isArray(req.body.languages) ? req.body.languages.join(', ') : '';

    // SQL Query: Uses '?' placeholders for secure prepared statements
    const sql = `
        INSERT INTO SurveyResponses 
        (name, email, age, role, recommend, languages, comments)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    // Values array corresponding to the '?' placeholders
    const values = [
        name,
        email,
        parseInt(age) || null, // Convert age to integer, or null if invalid
        role,
        recommend || '',
        languages,
        comments
    ];

    // Execute the query using the connection pool
    pool.execute(sql, values, (err, result) => {
        if (err) {
            console.error("Database Error:", err);
            // Send a detailed error message
            return res.status(500).send(`Error submitting the survey: ${err.message}. Check database connection and table structure.`);
        }

        // Success response
        console.log("Record inserted successfully:", result.insertId);
        res.status(200).send("Thank you for your submission! Data saved successfully.");
    });
});

// Vercel requires the app instance to be exported
module.exports = app;