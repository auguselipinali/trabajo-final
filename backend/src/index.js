require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dbConnect = require('./config/mongo');

const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const healthRoutes = require('./routes/health.routes');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/health', healthRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'API OK' });
});

// Primero intentamos conectar a la DB y recién después levantamos el server
dbConnect().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor backend escuchando en el puerto ${PORT}`);
  });
});
