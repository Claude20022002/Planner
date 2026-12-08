// Sert le build pendant la recette locale et ferme l’aperçu à la fin.
const path = require('node:path');

module.exports = async () => {
  const { preview } = await import('vite');
  const { httpServer } = await preview({
    configFile: false,
    root: path.resolve(__dirname, '../..'),
    preview: { host: '127.0.0.1', port: Number(process.env.COU_04_PORT || '4384'), strictPort: true },
  });
  return () => new Promise((resoudre, rejeter) => {
    httpServer.close((erreur) => erreur ? rejeter(erreur) : resoudre());
    httpServer.closeAllConnections();
  });
};
