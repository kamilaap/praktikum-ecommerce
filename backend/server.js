
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Konfigurasi koneksi database
const dbConfig = {
    host: process.env.DB_HOST || 'database',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'rahasia123',
    database: process.env.DB_NAME || 'ecommerce_db'
};

let pool;

// Inisialisasi koneksi database
async function initDB() {
    while (!pool) {
        try {
            pool = mysql.createPool(dbConfig);

            await pool.query('SELECT 1');

            console.log('Berhasil terhubung ke database MySQL!');

        } catch (err) {
            console.log(
                'Menunggu database MySQL siap... mencoba lagi dalam 3 detik'
            );

            pool = null;

            await new Promise(res => setTimeout(res, 3000));
        }
    }
}

// Endpoint mengambil semua produk
app.get('/api/products', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM products'
        );

        res.json(rows);

    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

// Endpoint memproses checkout pesanan
app.post('/api/orders', async (req, res) => {

    const { customer_name, cart } = req.body;

    if (!customer_name || !cart || cart.length === 0) {
        return res.status(400).json({
            error: 'Nama pelanggan dan keranjang wajib diisi.'
        });
    }

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        let totalAmount = 0;
        const summaryList = [];

        for (const item of cart) {

            const [rows] = await conn.query(
                'SELECT * FROM products WHERE id = ? FOR UPDATE',
                [item.id]
            );

            if (rows.length === 0 || rows[0].stock < item.qty) {
                throw new Error(
                    `Stok tidak mencukupi untuk produk: ${item.name}`
                );
            }

            totalAmount += rows[0].price * item.qty;

            summaryList.push(
                `${rows[0].name} (x${item.qty})`
            );

            await conn.query(
                'UPDATE products SET stock = stock - ? WHERE id = ?',
                [item.qty, item.id]
            );
        }

        const itemsSummary = summaryList.join(', ');

        const [result] = await conn.query(
            'INSERT INTO orders (customer_name, total_amount, items_summary) VALUES (?, ?, ?)',
            [customer_name, totalAmount, itemsSummary]
        );

        await conn.commit();

        res.status(201).json({
            message: 'Pesanan berhasil dibuat!',
            order_id: result.insertId,
            total_amount: totalAmount
        });

    } catch (err) {

        await conn.rollback();

        res.status(400).json({
            error: err.message
        });

    } finally {
        conn.release();
    }
});

// Endpoint melihat riwayat transaksi
app.get('/api/orders', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM orders ORDER BY created_at DESC'
        );

        res.json(rows);

    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

// Menjalankan server
const PORT = 3000;

initDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Backend API berjalan pada port ${PORT}`);
    });
});
