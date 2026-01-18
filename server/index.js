// server/index.js
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;
// Kita update URL-nya sedikit untuk memastikan benar
const BASE_URL = 'https://melolo-api-azure.vercel.app/api/melolo';

// FUNGSI BANTUAN: Supaya kita menyamar jadi Browser (Chrome)
const axiosConfig = {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
};

// 1. API Home
app.get('/api/home', async (req, res) => {
    try {
        console.log("Sedang mengambil data home..."); // Cek terminal untuk lihat ini
        const response = await axios.get(`${BASE_URL}/latest`, axiosConfig);
        console.log("Data berhasil didapat!"); 
        res.json(response.data);
    } catch (error) {
        console.error("ERROR DI BACKEND:", error.message); // Ini akan muncul di terminal
        // Tetap kirim respon kosong biar frontend tidak bengong
        res.json({ results: [] }); 
    }
});

// 2. API Detail
app.get('/api/detail/:book_id', async (req, res) => {
    try {
        const { book_id } = req.params;
        const response = await axios.get(`${BASE_URL}/detail/${book_id}`, axiosConfig);
        res.json(response.data);
    } catch (error) {
        console.error("Error Detail:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// 3. IMAGE PROXY - Untuk mencegah masalah CORS dan expired image
app.get('/api/image', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) {
            return res.status(400).json({ error: 'URL parameter diperlukan' });
        }
        
        // Decode URL jika sudah di-encode
        const decodedUrl = decodeURIComponent(url);
        console.log("Fetching image:", decodedUrl);
        
        // Fetch image dengan User-Agent
        const response = await axios.get(decodedUrl, {
            ...axiosConfig,
            responseType: 'arraybuffer'
        });
        
        // Tentukan content-type berdasarkan header atau URL
        const contentType = response.headers['content-type'] || 'image/jpeg';
        
        res.set('Content-Type', contentType);
        res.set('Cache-Control', 'public, max-age=3600'); // Cache 1 jam
        res.send(response.data);
    } catch (error) {
        console.error("Image proxy error:", error.message);
        // Fallback: kirim placeholder
        res.status(500).json({ error: 'Gagal load image' });
    }
});

// 4. API Stream
app.get('/api/stream/:vid_id', async (req, res) => {
    try {
        const { vid_id } = req.params;
        const response = await axios.get(`${BASE_URL}/stream/${vid_id}`, axiosConfig);
        res.json(response.data);
    } catch (error) {
        console.error("Error Stream:", error.message);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => console.log(`Server Backend jalan di http://localhost:${PORT}`));