import { put } from '@vercel/blob';

export const config = {
  api: {
    bodyParser: false, // Important: Vercel gère le corps de la requête
  },
};

export default async function handler(request, response) {
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get('filename');

  if (!filename) {
    return response.status(400).json({ error: "Le nom du fichier est requis." });
  }

  // On envoie le fichier reçu au service Blob de Vercel
  const blob = await put(filename, request.body, {
    access: 'public',
  });

  // On renvoie l'URL de l'image stockée
  return response.status(200).json(blob);
}