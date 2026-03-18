const express = require('express');
const path = require('path');
const { generateMusic } = require('./ai-service');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.json());

// API endpoint for music generation
app.post('/api/generate', async (req, res) => {
    console.log('Received generation request:', req.body);
    const result = await generateMusic(req.body);

    const { description, region, instruments, rhythm, duration, authenticity, style } = req.body;
    const { score, elements, audioUrl } = result;

    const sql = `INSERT INTO music_history
        (description, region, instruments, rhythm, duration, authenticity, style, score, elements, audioUrl)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const params = [
        description,
        region,
        JSON.stringify(instruments),
        rhythm,
        duration,
        authenticity,
        style,
        score,
        JSON.stringify(elements),
        audioUrl
    ];

    db.run(sql, params, function(err) {
        if (err) {
            console.error('Error inserting into database:', err.message);
            return res.status(500).json({ error: 'Failed to save to history' });
        }
        res.json({ ...result, id: this.lastID });
    });
});

// API endpoint for retrieving music history
app.get('/api/history', (req, res) => {
    db.all("SELECT * FROM music_history ORDER BY created_at DESC", [], (err, rows) => {
        if (err) {
            console.error('Error fetching from database:', err.message);
            return res.status(500).json({ error: 'Failed to fetch history' });
        }
        const formattedRows = rows.map(row => ({
            ...row,
            instruments: JSON.parse(row.instruments || '[]'),
            elements: JSON.parse(row.elements || '[]')
        }));
        res.json(formattedRows);
    });
});

// API endpoint for toggling favorite status
app.post('/api/history/:id/favorite', (req, res) => {
    const { id } = req.params;
    const { is_favorite } = req.body;

    db.run("UPDATE music_history SET is_favorite = ? WHERE id = ?", [is_favorite ? 1 : 0, id], function(err) {
        if (err) {
            console.error('Error updating favorite status:', err.message);
            return res.status(500).json({ error: 'Failed to update favorite status' });
        }
        res.json({ success: true, id, is_favorite });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
