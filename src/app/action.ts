'use server';

import sharp from 'sharp';
import toIco from 'to-ico';

export async function processImage(formData: FormData) {
  try {
    const file = formData.get('image') as File;
    const mode = formData.get('mode') as string;
    const targetFormat = formData.get('format') as string;
    const quality = parseInt((formData.get('quality') as string) || '85', 10);

    if (!file) {
      return { error: 'No image file provided.' };
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const isSvgInput = file.type === 'image/svg+xml' || file.name.endsWith('.svg');
    let imageProcessor = isSvgInput 
      ? sharp(buffer, { density: 300 }).rotate() 
      : sharp(buffer).rotate();

    let outputBuffer: Buffer;
    let mimeType: string;
    let ext: string;
    let suffix: string;

    if (mode === 'convert' && targetFormat) {
      if (targetFormat === 'ico') {
        mimeType = 'image/x-icon';
        ext = '.ico';
        suffix = 'converted-ico';

        // ICO requires square PNG buffers resized for icon dimensions (e.g. 32x32, 48x48)
        const squarePngBuffer = await imageProcessor
          .resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .png()
          .toBuffer();

        outputBuffer = await toIco([squarePngBuffer], { sizes: [16, 24, 32, 48, 64, 128, 256], resize: true });
      } else if (targetFormat === 'svg') {
        if (!isSvgInput) {
          return { error: 'Cannot convert raster images into vector SVG format.' };
        }
        outputBuffer = buffer;
        mimeType = 'image/svg+xml';
        ext = '.svg';
        suffix = 'converted-svg';
      } else {
        mimeType = `image/${targetFormat}`;
        ext = `.${targetFormat}`;
        suffix = `converted-${targetFormat}`;

        if (targetFormat === 'webp') {
          outputBuffer = await imageProcessor.webp({ quality }).toBuffer();
        } else if (targetFormat === 'jpeg' || targetFormat === 'jpg') {
          outputBuffer = await imageProcessor.jpeg({ quality, mozjpeg: true }).toBuffer();
          mimeType = 'image/jpeg';
          ext = '.jpg';
        } else if (targetFormat === 'avif') {
          outputBuffer = await imageProcessor.avif({ quality }).toBuffer();
        } else if (targetFormat === 'png') {
          outputBuffer = await imageProcessor.png({ quality: Math.round((quality / 100) * 9) }).toBuffer();
        } else {
          return { error: 'Unsupported target format.' };
        }
      }
    } else {
      // Compress mode
      if (isSvgInput) {
        outputBuffer = buffer;
        mimeType = 'image/svg+xml';
        ext = '.svg';
        suffix = 'compressed';
      } else {
        mimeType = file.type;
        const lastDot = file.name.lastIndexOf('.');
        ext = lastDot !== -1 ? file.name.substring(lastDot) : '.jpg';
        suffix = 'compressed';

        if (mimeType.includes('png')) {
          outputBuffer = await imageProcessor.png({ quality: Math.max(1, Math.min(100, quality)) }).toBuffer();
        } else if (mimeType.includes('webp')) {
          outputBuffer = await imageProcessor.webp({ quality }).toBuffer();
        } else if (mimeType.includes('avif')) {
          outputBuffer = await imageProcessor.avif({ quality }).toBuffer();
        } else {
          outputBuffer = await imageProcessor.jpeg({ quality, mozjpeg: true }).toBuffer();
        }
      }
    }

    const base64String = outputBuffer.toString('base64');
    const dataUrl = `data:${mimeType};base64,${base64String}`;

    const originalName = file.name.lastIndexOf('.') !== -1 
      ? file.name.substring(0, file.name.lastIndexOf('.')) 
      : file.name;
    const filename = `${originalName}-${suffix}${ext}`;

    return { dataUrl, filename };
  } catch (err: any) {
    console.error('Image processing error:', err);
    return { error: err.message || 'Failed to process image.' };
  }
}