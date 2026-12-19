const fs = require('fs/promises');
const path = require('path');

const dataFile = path.join(__dirname, '..', 'data', 'messages.json');
const resultFile = path.join(__dirname, '..', 'views', 'result.html');
const clean = (value) => String(value ?? '').trim();
const escapeHtml = (text) => text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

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

    const entry = { name, email, message, date: new Date().toISOString() };
    const messages = JSON.parse(await fs.readFile(dataFile, 'utf8'));
    messages.push(entry);
    await fs.writeFile(dataFile, JSON.stringify(messages, null, 2));

    const values = {
        name: escapeHtml(entry.name),
        email: escapeHtml(entry.email),
        message: escapeHtml(entry.message),
        date: entry.date
    };
    const template = await fs.readFile(resultFile, 'utf8');
    const html = Object.entries(values)
        .reduce((page, [key, value]) => page.replaceAll(`{{${key}}}`, value), template);

    res.send(html);
};

module.exports = { showForm, submitForm };