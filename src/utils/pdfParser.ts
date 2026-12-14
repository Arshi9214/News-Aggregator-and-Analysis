import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs`;

export interface PDFParseResult {
  text: string;
  pageCount: number;
  metadata: {
    title?: string;
    author?: string;
    subject?: string;
    keywords?: string;
    creationDate?: Date;
  };
}

export async function extractTextFromPDF(file: File): Promise<PDFParseResult> {
  try {
    if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
      throw new Error('Invalid file type. Please upload a PDF file.');
    }

    const arrayBuffer = await file.arrayBuffer();

    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      throw new Error('File is empty or corrupted.');
    }

    const loadingTask = pdfjsLib.getDocument({
      data: arrayBuffer,
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true
    });
    const pdf = await loadingTask.promise;

    const pageCount = pdf.numPages;

    if (pageCount === 0) {
      throw new Error('PDF has no pages.');
    }

    let fullText = '';

    for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();

      const items = textContent.items.filter(
        (item: any) => 'str' in item && item.str.length > 0
      );

      const lineMap = new Map<number, any[]>();
      for (const item of items as any[]) {
        const y = Math.round(item.transform[5]);
        let lineKey = y;
        for (const key of lineMap.keys()) {
          if (Math.abs(key - y) <= 3) {
            lineKey = key;
            break;
          }
        }
        if (!lineMap.has(lineKey)) lineMap.set(lineKey, []);
        lineMap.get(lineKey)!.push(item);
      }

      const sortedLines = Array.from(lineMap.entries())
        .sort((a, b) => b[0] - a[0]);

      const pageText = sortedLines.map(([, lineItems]) => {
        const sorted = lineItems.sort(
          (a: any, b: any) => a.transform[4] - b.transform[4]
        );

        let lineText = '';
        for (let i = 0; i < sorted.length; i++) {
          const item = sorted[i];
          if (i === 0) {
            lineText += item.str;
          } else {
            const prev = sorted[i - 1];
            const prevEnd = prev.transform[4] + (prev.width || 0);
            const gap = item.transform[4] - prevEnd;
            lineText += (gap > 3 ? ' ' : '') + item.str;
          }
        }
        return lineText;
      }).join('\n');

      fullText += pageText + '\n\n';
    }

    const metadata = await pdf.getMetadata();
    const info = metadata.info as any;

    return {
      text: fullText.trim(),
      pageCount,
      metadata: {
        title: info?.Title || undefined,
        author: info?.Author || undefined,
        subject: info?.Subject || undefined,
        keywords: info?.Keywords || undefined,
        creationDate: info?.CreationDate ? new Date(info.CreationDate) : undefined,
      }
    };
  } catch (error: any) {
    console.error('Error parsing PDF:', error);

    if (error.message?.includes('Invalid PDF')) {
      throw new Error('Invalid PDF structure. The file may be corrupted.');
    }
    if (error.message?.includes('password')) {
      throw new Error('PDF is password protected. Please unlock it first.');
    }

    throw new Error(error.message || 'Failed to parse PDF file. Please ensure the file is a valid PDF.');
  }
}

export function analyzePDFContent(text: string): {
  wordCount: number;
  hasStructure: boolean;
  estimatedReadingTime: number;
  sections: string[];
} {
  const wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
  const estimatedReadingTime = Math.ceil(wordCount / 200);

  const sectionPatterns = [
    /^(chapter|section|part)\s+\d+/im,
    /^(introduction|conclusion|abstract|summary)/im,
    /^[A-Z\s]{10,}$/m
  ];

  const hasStructure = sectionPatterns.some(pattern => pattern.test(text));

  const lines = text.split('\n');
  const sections = lines
    .filter(line => {
      const trimmed = line.trim();
      return trimmed.length > 5 &&
             trimmed.length < 100 &&
             /^[A-Z]/.test(trimmed);
    })
    .slice(0, 10);

  return {
    wordCount,
    hasStructure,
    estimatedReadingTime,
    sections
  };
}
