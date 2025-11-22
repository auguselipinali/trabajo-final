const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri) {
      console.error('❌ No se encontró MONGODB_URI en el archivo .env');
      process.exit(1);
    }

    await mongoose.connect(uri, {
      // useNewUrlParser y useUnifiedTopology ya no son necesarios en versiones nuevas,
      // pero algunas guías los siguen poniendo; los dejamos fuera para simplificar.
    });

    console.log('✅ Conectado a MongoDB');
  } catch (error) {
    console.error('❌ Error al conectar a MongoDB:', error.message);
    process.exit(1); // Corta la app si no se puede conectar
  }
};

module.exports = connectDB;
