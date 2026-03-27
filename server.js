const express = require('express');
const app = express();
require('dotenv').config();
app.use(express.json());

// rota teste
app.get('/', (req, res) => {
  res.send('API rodando');
});

const faturasRoutes = require('./routes/faturas');

app.use('/api', faturasRoutes);

app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000');
});
