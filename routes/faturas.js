const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const { listarArquivos, baixarArquivo } = require('../driverservice');
const { extrairDadosFatura } = require('../llmService');

const downloadsPath = path.join(__dirname, '../downloads');

// garante que a pasta existe
if (!fs.existsSync(downloadsPath)) {
  fs.mkdirSync(downloadsPath, { recursive: true });
}

router.get('/faturas', async (req, res) => {
  try {
    const arquivos = await listarArquivos();

    const resultados = [];

    for (const file of arquivos) {
        //evita nome duplicado
      const filePath = path.join(downloadsPath, `${file.id}-${file.name}`);

      // 🔥 verifica se já existe
      if (!fs.existsSync(filePath)) {

        const stream = await baixarArquivo(file.id, file.mimeType);
        const writeStream = fs.createWriteStream(filePath);

        stream.pipe(writeStream);

        // espera terminar o download
        await new Promise((resolve, reject) => {
          writeStream.on('finish', resolve);
          writeStream.on('error', reject);
        });
      } else {
        console.log(`Já existe, pulando: ${file.name}`);
      }

      // processa com LLM
      const dados = await extrairDadosFatura(filePath);

      resultados.push(dados);
    }

    res.json(resultados);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: error.message });
  }
});

module.exports = router;