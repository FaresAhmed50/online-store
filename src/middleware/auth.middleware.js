const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).send({ message: 'No token provided!' });
  }

  // Expect "Bearer <token>"
  const bearer = token.split(' ');
  const tokenVal = bearer.length === 2 ? bearer[1] : token;

  jwt.verify(tokenVal, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: 'Unauthorized!' });
    }
    req.user = decoded;
    next();
  });
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.type === 'admin') {
    next();
  } else {
    res.status(403).send({ message: 'Require Admin Role!' });
  }
};

const isCustomer = (req, res, next) => {
    if (req.user && req.user.type === 'customer') {
      next();
    } else {
      res.status(403).send({ message: 'Require Customer Role!' });
    }
  };

module.exports = {
  verifyToken,
  isAdmin,
  isCustomer
};
