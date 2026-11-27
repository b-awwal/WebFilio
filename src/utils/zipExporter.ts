import JSZip from 'jszip';
import { PortfolioData } from '../types/portfolio';
import { generatePortfolioBundle } from './portfolioGenerator';

async function assetDataToBlob(dataUrl: string): Promise<Blob> {
  if (dataUrl.startsWith('data:')) {
    const [header, base64] = dataUrl.split(',');
    const mimeMatch = header.match(/data:([^;]+)/);
    const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  }
  const response = await fetch(dataUrl);
  if (!response.ok) {
    throw new Error(`Unable to bundle asset: ${dataUrl}`);
  }
  return response.blob();
}

export async function exportPortfolioZip(data: PortfolioData): Promise<{ fileName: string; fileCount: number }> {
  const bundle = generatePortfolioBundle(data, 'export');
  const zip = new JSZip();

  zip.file('index.html', bundle.indexHtml);
  zip.file('styles.css', bundle.stylesCss);
  zip.file('script.js', bundle.scriptJs);
  zip.file('README.md', bundle.readmeMd);
  zip.file('portfolio-data.json', JSON.stringify(data, null, 2));

  let assetCount = 0;
  if (bundle.assetMap.size > 0) {
    const assetsFolder = zip.folder('assets');
    if (assetsFolder) {
      for (const { asset, exportPath } of bundle.assetMap.values()) {
        const relativeName = exportPath.replace(/^assets\//, '');
        const blob = await assetDataToBlob(asset.dataUrl);
        assetsFolder.file(relativeName, blob);
        assetCount++;
      }
    }
  }

  const slug =
    (data.profile.fullName || 'my')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'my';
  const fileName = `${slug}-webfolio.zip`;

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const objectUrl = URL.createObjectURL(zipBlob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);

  return { fileName, fileCount: 5 + assetCount };
}
