const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: 'gemini-2.0-flash',
});

async function extrairDadosFatura(filePath) {
  const fileBuffer = fs.readFileSync(filePath);

  const result = await model.generateContent([
    {
      inlineData: {
        data: fileBuffer.toString('base64'),
        mimeType: 'application/pdf',
      },
    },
    `
Analise esta fatura de energia elétrica e retorne EXCLUSIVAMENTE um JSON válido no seguinte formato:

{
  "numero_cliente": "string",
  "mes_referencia": "string",
  "energia_eletrica_kwh": number,
  "energia_eletrica_valor": number,
  "energia_scee_kwh": number,
  "energia_scee_valor": number,
  "energia_compensada_kwh": number,
  "energia_compensada_valor": number,
  "contribuicao_iluminacao_publica": number
}

Regras:
- Não retorne texto fora do JSON
- Valores monetários devem ser números (ex: 104.81)
- kWh devem ser números
- Se não encontrar, retorne null
`,
  ]);

  const response = await result.response;
  const texto = response.text();

  try {
    return JSON.parse(texto);
  } catch (e) {
    console.error('Erro ao converter JSON:', texto);
    throw e;
  }
}

module.exports = { extrairDadosFatura };