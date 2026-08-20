'use server';

import sharp from 'sharp';

export async function convertImage(formData: FormData) {
  try {
    const file = formData.get('image') as File;
    const format = (formData.get('format') as string) || 'webp';
    const quality = parseInt(formData.get('quality') as string, 10) || 80;

    if (!file) {
      return { error: 'No image file uploaded.' };
    }

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Process image with Sharp
    let pipeline = sharp(buffer);

    switch (format) {
      case 'webp':
        pipeline = pipeline.webp({ quality });
        break;
      case 'jpeg':
      case 'jpg':
        pipeline = pipeline.jpeg({ quality });
        break;
      case 'png':
        pipeline = pipeline.png({ quality });
        break;
      case 'avif':
        pipeline = pipeline.avif({ quality });
        break;
      default:
        pipeline = pipeline.webp({ quality });
    }

    const outputBuffer = await pipeline.toBuffer();
    
    // Convert buffer back to base64 data URL to send cleanly back to the client
    const base64Data = outputBuffer.toString('base64');
    const mimeType = `image/${format === 'jpg' ? 'jpeg' : format}`;
    const dataUrl = `data:${mimeType};base64,${base64Data}`;

    const originalName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
    const filename = `${originalName}.${format === 'jpg' ? 'jpeg' : format}`;

    return { success: true, dataUrl, filename };
  } catch (error) {
    console.error('Conversion error:', error);
    return { error: 'Image conversion failed.' };
  }
}