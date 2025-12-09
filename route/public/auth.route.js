const express = require("express");
const passport = require("passport");
const router = express.Router();

router.post("/login", async (req, res, next) => {
  console.log('Login route called with body:', req.body);

  passport.authenticate("login", { session: false }, (err, user, info) => {
    if (err) {
      console.error('Error during authentication:', err);
      return res.status(500).json({ message: "Erro de autenticação" });
    }
    if (!user) {
      console.warn('Authentication failed, user not found.');
      return res.status(401).json({ message: "Erro de autenticação" });
    }

    const token = user.getJwtToken();
    console.log('Authentication successful, token generated');

    // Em ambientes com HTTPS (ou por trás de proxy com trust proxy):
    const isProd = process.env.NODE_ENV === 'production';

    res.cookie('token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Opcional: manter retorno no body por compatibilidade temporária
    return res.json({ token });
  })(req, res, next);
});

module.exports = router;