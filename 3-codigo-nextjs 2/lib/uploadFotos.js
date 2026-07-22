import { supabase } from './supabase';

// Sube un array de File a Storage y devuelve las URLs públicas
export async function subirFotos(files, carpeta) {
  const urls = [];
  for (const file of files) {
    const nombreArchivo = `${carpeta}/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from('fotos-negocios').upload(nombreArchivo, file);
    if (error) {
      console.error('Error subiendo foto:', error);
      continue;
    }
    const { data } = supabase.storage.from('fotos-negocios').getPublicUrl(nombreArchivo);
    urls.push(data.publicUrl);
  }
  return urls;
}
