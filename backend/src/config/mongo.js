// src/config/mongo.js
const mongoose = require('mongoose');

const dbConnect = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri) {
      console.error('❌ No se encontró MONGO_URI en el archivo .env');
      process.exit(1);
    }

    await mongoose.connect(uri);

    console.log('✅ Conectado a MongoDB');
  } catch (error) {
    console.error('❌ Error al conectar a MongoDB:', error.message);
    process.exit(1); // si no hay DB, no tiene sentido dejar el server vivo
  }
};

module.exports = dbConnect;
