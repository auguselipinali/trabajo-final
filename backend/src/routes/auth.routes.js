const express = require('express');
const router = express.Router();

const { register, login, me } = require('../controllers/auth.controller');
const { authRequired, isAdmin } = require('../middlewares/auth.middleware');

// Registro
router.post('/register', register);

// Login
router.post('/login', login);

// Info del usuario logueado
router.get('/me', authRequired, me);

// Ejemplo de ruta solo para admins (para probar el middleware de rol)
router.get('/admin-only', authRequired, isAdmin, (req, res) => {
  return res.json({
    message: 'Bienvenido, admin',
    user: req.user
  });
});

module.exports = router;
