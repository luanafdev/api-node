const { google } = require('googleapis');
const path = require('path');

const auth = new google.auth.GoogleAuth({
  keyFile: path.join(__dirname, 'credentials.json'),
  scopes: ['https://www.googleapis.com/auth/drive.readonly'],
});

const drive = google.drive({ version: 'v3', auth });

const FOLDER_ID = '1j1x3H8nPpM0HU0pujDHYCyNKz57_p9Xh';

// 🔥 função recursiva pra buscar arquivos dentro de subpastas
async function listarArquivosRecursivo(folderId) {
  const res = await drive.files.list({
    q: `'${folderId}' in parents`,
    fields: 'files(id, name, mimeType)',
  });

  let arquivos = [];

  for (const file of res.data.files) {

    if (file.mimeType === 'application/vnd.google-apps.folder') {
      const subArquivos = await listarArquivosRecursivo(file.id);
      arquivos = arquivos.concat(subArquivos);
    } 

    else if (file.mimeType === 'application/pdf') {
      arquivos.push(file);
    }
  }

  return arquivos;
}

async function listarArquivos() {
  return await listarArquivosRecursivo(FOLDER_ID);
}

async function baixarArquivo(fileId, mimeType) {

    if (!mimeType.includes('google-apps')) {
    const res = await drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'stream' }
    );
    return res.data;
  }

  const res = await drive.files.export(
    {
      fileId,
      mimeType: 'application/pdf',
    },
    { responseType: 'stream' }
  );

  return res.data;
}

module.exports = { listarArquivos, baixarArquivo };