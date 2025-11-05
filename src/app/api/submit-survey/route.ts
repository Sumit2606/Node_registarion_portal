// src/app/api/submit-survey/route.ts

import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise'; // Use the promise-based API for modern async/await

// --- Database Configuration ---
// These environment variables MUST be set in your Vercel project settings
const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    
    // Recommended settings for serverless environments
    waitForConnections: true, 
    connectionLimit: 10,
    queueLimit: 0
};

// Create a connection pool outside of the request handler for maximum reuse
const pool = mysql.createPool(dbConfig);

// Next.js Route Handler for handling POST requests to /api/submit-survey
export async function POST(request: Request) {
    try {
        // Next.js automatically parses the FormData sent from the client
        const formData = await request.formData();
        
        // Extract data and safely cast to string
        const name = formData.get('name') as string;
        const email = formData.get('email') as string;
        const age = formData.get('age') as string;
        const role = formData.get('role') as string;
        const recommend = formData.get('recommend') as string;
        const comments = formData.get('comments') as string;
        
        // Collect all checkbox values (named 'languages[]') into an array and join them
        const languagesArray = formData.getAll('languages[]');
        const languages = languagesArray.join(', ');

        // SQL Query: Uses '?' placeholders for secure prepared statements
        const sql = `
            INSERT INTO SurveyResponses 
            (name, email, age, role, recommend, languages, comments)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        const values = [
            name,
            email,
            // Parse age to integer, or set to null if it's invalid
            parseInt(age) || null, 
            role,
            recommend || '',
            languages,
            comments
        ];

        // Execute the query
        await pool.execute(sql, values);

        // Success response
        return NextResponse.json(
            { message: "Thank you for your submission! Data saved successfully." },
            { status: 200 }
        );

    } catch (error: any) {
        console.error("Database or Server Error:", error);
        // Error response (send error message back to the client)
        return NextResponse.json(
            { message: `Submission failed. Server Error: ${error.message}` },
            { status: 500 }
        );
    }
}