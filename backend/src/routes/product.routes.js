// src/routes/product.routes.js
const express = require('express');
const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/product.controller');

const { authRequired, isAdmin } = require('../middlewares/auth.middleware');

// GET /api/products - Público (todos pueden ver)
router.get('/', getProducts);

// GET /api/products/:id - Público (todos pueden ver un producto)
router.get('/:id', getProductById);

// POST /api/products - Solo ADMIN puede crear
router.post('/', authRequired, isAdmin, createProduct);

// PUT /api/products/:id - Solo ADMIN puede editar
router.put('/:id', authRequired, isAdmin, updateProduct);

// DELETE /api/products/:id - Solo ADMIN puede eliminar
router.delete('/:id', authRequired, isAdmin, deleteProduct);

module.exports = router;