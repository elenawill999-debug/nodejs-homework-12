import express from 'express';
import { ObjectId } from 'mongodb';
import { connectDB } from './db/index.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

let products;

// Проверка данных продукта
function isValidProduct(data) {
    return data &&
        typeof data.name === 'string' &&
        data.name.trim() !== '' &&
        typeof data.price === 'number' &&
        Number.isFinite(data.price) &&
        data.price >= 0 &&
        typeof data.description === 'string';
}

// POST — создание продукта
app.post('/products', async (req, res) => {
    try {
        if (!isValidProduct(req.body)) {
            return res.status(400).json({
                message: 'Invalid product data'
            });
        }

        const { name, price, description } = req.body;
        const product = { name, price, description };

        const result = await products.insertOne(product);

        res.status(201).json({
            ...product,
            _id: result.insertedId
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error creating product'
        });
    }
});

// GET — получение всех продуктов
app.get('/products', async (req, res) => {
    try {
        const result = await products.find().toArray();

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: 'Error getting products'
        });
    }
});

// GET — получение продукта по ID
app.get('/products/:id', async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        const product = await products.findOne({
            _id: new ObjectId(req.params.id)
        });

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({
            message: 'Error getting product'
        });
    }
});

// PUT — обновление продукта
app.put('/products/:id', async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        if (!isValidProduct(req.body)) {
            return res.status(400).json({
                message: 'Invalid product data'
            });
        }

        const { name, price, description } = req.body;

        const result = await products.updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: { name, price, description } }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json({
            message: 'Product updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error updating product'
        });
    }
});

// DELETE — удаление продукта
app.delete('/products/:id', async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        const result = await products.deleteOne({
            _id: new ObjectId(req.params.id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json({
            message: 'Product deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error deleting product'
        });
    }
});

// Запуск сервера
async function startServer() {
    try {
        const db = await connectDB();

        products = db.collection('products');

        app.listen(PORT, '127.0.0.1', () => {
            console.log(
                `Server is running on http://localhost:${PORT}`
            );
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
}

startServer();