// src/app/page.tsx

'use client'; // This directive tells Next.js this is a client-side component

import { useState } from 'react';
import type React from 'react';

// Define the initial state structure for the form data
interface FormData {
    name: string;
    email: string;
    age: string;
    role: string;
    recommend: string;
    languages: string[];
    comments: string;
}

// Base style for form inputs to ensure visibility in dark mode
const inputStyle: React.CSSProperties = {
    backgroundColor: '#333',
    color: '#fff',
    border: '1px solid #777',
    padding: '10px',
    width: '100%',
    boxSizing: 'border-box',
    marginTop: '5px' // Add a small space below the label
};

export default function SurveyPage() {
    // State to hold the form data (used for controlled inputs and resetting)
    const [formData, setFormData] = useState<FormData>({
        name: '', email: '', age: '', role: '',
        recommend: '', languages: [], comments: ''
    });
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        
        // Handle checkbox logic
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({
                ...prev,
                languages: checked 
                    ? [...prev.languages, value]
                    : prev.languages.filter(lang => lang !== value)
            }));
        } else {
            // Handle all other input types
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setStatus('loading');
        setMessage('');

        const formElement = e.currentTarget;
        // Use the native FormData object, which automatically collects all form data
        const formDataToSend = new FormData(formElement);
        
        try {
            // Fetch posts the data to the Next.js Route Handler
            const response = await fetch('/api/submit-survey', {
                method: 'POST',
                body: formDataToSend, // Send the native FormData object
            });

            const data = await response.json(); // Expect a JSON response

            if (response.ok) {
                setStatus('success');
                setMessage(data.message);
                // Reset local state and native form fields
                setFormData({ name: '', email: '', age: '', role: '', recommend: '', languages: [], comments: '' });
            } else {
                setStatus('error');
                setMessage(data.message || "Submission failed due to an unknown error.");
            }
        } catch (error) {
            console.error('Network Error:', error);
            setStatus('error');
            setMessage("Network error occurred. Please try again.");
        }
    };

    return (
        <main style={{ padding: '20px', maxWidth: '600px', margin: '20px auto', fontFamily: 'Arial, sans-serif' }}>
            {/* Added white color for heading in case the page background is dark */}
            <h1 style={{ color: '#fff' }}>Developer Survey</h1> 
            
            <form onSubmit={handleSubmit} id="form" style={{ display: 'grid', gap: '15px' }}>
                
                {/* Name & Email */}
                <div style={{color: '#fff'}}>
                    <label htmlFor="name" style={{ display: 'block' }}>Name</label>
                    <input 
                        type="text" 
                        id="name" 
                        name="name" 
                        value={formData.name} 
                        onChange={handleChange} 
                        required 
                        style={inputStyle}
                    />
                </div>
                <div style={{color: '#fff'}}>
                    <label htmlFor="email" style={{ display: 'block' }}>Email</label>
                    <input 
                        type="email" 
                        id="email" 
                        name="email" 
                        value={formData.email} 
                        onChange={handleChange} 
                        required 
                        style={inputStyle}
                    />
                </div>
                
                {/* Age & Role */}
                <div style={{color: '#fff'}}>
                    <label htmlFor="age" style={{ display: 'block' }}>Age</label>
                    <input 
                        type="number" 
                        id="age" 
                        name="age" 
                        value={formData.age} 
                        onChange={handleChange} 
                        required 
                        min="1" 
                        style={inputStyle}
                    />
                </div>
                <div style={{color: '#fff'}}>
                    <label htmlFor="role" style={{ display: 'block' }}>Current Role</label>
                    <select 
                        name="role" 
                        id="role" 
                        value={formData.role} 
                        onChange={handleChange} 
                        required 
                        style={inputStyle}
                    >
                        <option value="" disabled>Select an option</option>
                        <option value="student">Student</option>
                        <option value="employee">Employee</option>
                        <option value="intern">Intern</option>
                        <option value="professional">Professional</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                
                {/* Recommendation Radio Buttons */}
                <fieldset style={{ border: '1px solid #ccc', padding: '10px', color: '#fff' }}>
                    <legend>Would you recommend to a friend?</legend>
                    {['Yes', 'No', 'Maybe'].map(option => (
                        <label key={option} style={{ marginRight: '15px' }}>
                            <input type="radio" name="recommend" value={option} 
                                checked={formData.recommend === option} onChange={handleChange} required /> {option}
                        </label>
                    ))}
                </fieldset>

                {/* Languages Checkboxes */}
                <fieldset style={{ border: '1px solid #ccc', padding: '10px', color: '#fff' }}>
                    <legend>Languages and Frameworks known</legend>
                    {['C', 'C++', 'Java', 'Python', 'JavaScript', 'React', 'Angular'].map(lang => (
                        <label key={lang} style={{ marginRight: '15px' }}>
                            <input type="checkbox" name="languages[]" value={lang} 
                                checked={formData.languages.includes(lang)} onChange={handleChange} /> {lang}
                        </label>
                    ))}
                </fieldset>

                {/* Comments */}
                <div style={{color: '#fff'}}>
                    <label htmlFor="comments" style={{ display: 'block' }}>Any comments or suggestions</label>
                    <textarea 
                        name="comments" 
                        id="comments" 
                        value={formData.comments} 
                        onChange={handleChange} 
                        rows={4}
                        style={{...inputStyle, resize: 'vertical'}} // allow vertical resizing
                    ></textarea>
                </div>
                
                {/* Submission Button and Status */}
                <button type="submit" disabled={status === 'loading'} style={{ padding: '10px', backgroundColor: '#0070f3', color: 'white', border: 'none', cursor: 'pointer' }}>
                    {status === 'loading' ? 'Submitting...' : 'Submit Survey'}
                </button>
                
                {message && (
                    <p style={{ color: status === 'error' ? 'red' : 'green', fontWeight: 'bold', textAlign: 'center' }}>
                        {message}
                    </p>
                )}
            </form>
        </main>
    );
}