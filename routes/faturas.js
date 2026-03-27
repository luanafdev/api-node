const express = require('express');
const router = express.Router();
const { listarArquivos, baixarArquivo } = require('../driverservice');
const fs = require('fs');

router.get('/faturas', async (req, res) => {
  try {
    const arquivos = await listarArquivos();

    const resultados = [];

    for (const file of arquivos) {
      const stream = await baixarArquivo(file.id, file.mimeType);

      const filePath = `./downloads/${file.name}`;
      const writeStream = fs.createWriteStream(filePath);

      stream.pipe(writeStream);

      resultados.push({
        nome: file.name,
        id: file.id,
      });
    }

    res.json(resultados);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: 'Erro ao buscar faturas' });
  }
});

module.exports = router;