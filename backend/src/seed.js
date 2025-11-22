// src/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');

const seedDatabase = async () => {
  try {
    // Conectar a MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Conectado a MongoDB');

    // Limpiar colecciones
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Colecciones limpiadas');

    // Crear usuarios
    const salt = await bcrypt.genSalt(10);
    
    const adminPassword = await bcrypt.hash('admin123', salt);
    const userPassword = await bcrypt.hash('user123', salt);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'admin'
    });

    const user = await User.create({
      name: 'Regular User',
      email: 'user@example.com',
      password: userPassword,
      role: 'user'
    });

    console.log('👤 Usuarios creados:');
    console.log('   Admin: admin@example.com / admin123');
    console.log('   User:  user@example.com / user123');

    // Crear productos
    const products = await Product.insertMany([
      {
        name: 'Laptop HP',
        description: 'Laptop HP Pavilion 15.6" Intel Core i5',
        price: 799.99,
        stock: 10
      },
      {
        name: 'Mouse Logitech',
        description: 'Mouse inalámbrico Logitech M185',
        price: 15.99,
        stock: 50
      },
      {
        name: 'Teclado Mecánico',
        description: 'Teclado mecánico RGB retroiluminado',
        price: 89.99,
        stock: 25
      },
      {
        name: 'Monitor Samsung',
        description: 'Monitor Samsung 24" Full HD',
        price: 199.99,
        stock: 15
      },
      {
        name: 'Auriculares Sony',
        description: 'Auriculares inalámbricos Sony WH-1000XM4',
        price: 349.99,
        stock: 8
      }
    ]);

    console.log(`📦 ${products.length} productos creados`);

    console.log('✨ Seed completado exitosamente');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en seed:', error);
    process.exit(1);
  }
};

seedDatabase();