import { put } from '@vercel/blob';
export const config = { api: { bodyParser: false } };
export default async function handler(request, response) {
    const { searchParams } = new URL(request.url, `https://${request.headers.host}`);
    const filename = searchParams.get('filename');
    if (!filename) { return response.status(400).json({ error: "Filename required." }); }
    const blob = await put(filename, request.body, { access: 'public' });
    return response.status(200).json(blob);
}
