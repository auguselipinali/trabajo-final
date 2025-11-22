// src/controllers/product.controller.js
const Product = require('../models/Product');

const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock } = req.body;

    const product = await Product.create({
      name,
      description,
      price,
      stock,
    });

    return res.status(201).json(product);
  } catch (error) {
    console.error('Error al crear producto:', error);
    return res.status(500).json({ message: 'Error al crear producto' });
  }
};

const getProducts = async (_req, res) => {
  try {
    const products = await Product.find();
    return res.json(products);
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return res.status(500).json({ message: 'Error al obtener productos' });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    return res.json(product);
  } catch (error) {
    console.error('Error al obtener producto por ID:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'ID de producto inválido' });
    }

    return res.status(500).json({ message: 'Error al obtener producto' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock } = req.body;

    const updated = await Product.findByIdAndUpdate(
      id,
      { name, description, price, stock },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    return res.json(updated);
  } catch (error) {
    console.error('Error al actualizar producto:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'ID de producto inválido' });
    }

    return res.status(500).json({ message: 'Error al actualizar producto' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Product.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    return res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar producto:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'ID de producto inválido' });
    }

    return res.status(500).json({ message: 'Error al eliminar producto' });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
