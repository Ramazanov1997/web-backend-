const fs = require('fs/promises');
const path = require('path');
const { pool } = require('../db');

const dataFile = path.join(__dirname, '..', 'data', 'messages.json');
const clean = (value) => String(value ?? '').trim();
const escapeHtml = (text) => text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const resultPage = ({ name, email, message, date }) => `<!DOCTYPE html>
<html>
    <head>
        <meta charset="UTF-8">
        <link rel="stylesheet" href="/style.css">
        <title>Message saved</title>
    </head>
    <body>
        <nav>
            <a href="/">Home</a>
            <a href="/about">About</a>
            <a href="/contact">Contact</a>
        </nav>
        <div class="all">
            <div class="about">
                <h1>Thank you, ${escapeHtml(name)}!</h1>
                <p>Your message has been saved.</p>
                <h2>Your message</h2>
                <p>${escapeHtml(message)}</p>
                <p>Email: ${escapeHtml(email)}</p>
                <p>Sent at: ${date}</p>
            </div>
        </div>
    </body>
</html>`;

const showForm = (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'views', 'contact.html'));
};

const submitForm = async (req, res) => {
    const name = clean(req.body?.name);
    const email = clean(req.body?.email);
    const message = clean(req.body?.message);

    if (!name || !email || !message) {
        return res.status(400).send('Name, email and message are required');
    }
    if (name.length > 100 || email.length > 255) {
        return res.status(400).send('Name must be at most 100 characters and email at most 255');
    }

    const entry = { name, email, message, date: new Date().toISOString() };

    try {
        await pool.query(
            'INSERT INTO contact_messages (name, email, message, created_at) VALUES ($1, $2, $3, $4)',
            [entry.name, entry.email, entry.message, entry.date]
        );
    } catch (err) {
        console.error('submitForm: database error:', err.message);
        return res.status(500).send('Could not save the message, please try again later');
    }

    const messages = JSON.parse(await fs.readFile(dataFile, 'utf8'));
    messages.push(entry);
    await fs.writeFile(dataFile, JSON.stringify(messages, null, 2));

    res.send(resultPage(entry));
};

module.exports = { showForm, submitForm };
