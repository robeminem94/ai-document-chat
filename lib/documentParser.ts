export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

const SUPPORTED_EXTENSIONS = new Set(["pdf", "txt"]);
const SUPPORTED_MIME_TYPES = new Set([
  "application/pdf",
  "text/plain",
  "application/octet-stream",
  "",
]);

type ParsedDocument = {
  text: string;
  pageCount?: number;
};

type PdfParse = (dataBuffer: Buffer) => Promise<{
  text?: string;
  numpages?: number;
}>;

export function getFileExtension(fileName: string) {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

export function formatBytes(bytes: number) {
  if (bytes === 0) return "0 Bytes";

  const sizes = ["Bytes", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, index);

  return `${value.toFixed(index === 0 ? 0 : 1)} ${sizes[index]}`;
}

export function validateDocumentFile(file: File) {
  const extension = getFileExtension(file.name);

  if (!SUPPORTED_EXTENSIONS.has(extension)) {
    return "Unsupported file type. Upload a PDF or TXT file.";
  }

  if (!SUPPORTED_MIME_TYPES.has(file.type)) {
    return "Unsupported file type. Upload a PDF or TXT file.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File is too large. The local demo limit is ${formatBytes(MAX_FILE_SIZE_BYTES)}.`;
  }

  return null;
}

export async function extractTextFromDocument(file: File): Promise<ParsedDocument> {
  const extension = getFileExtension(file.name);

  if (extension === "txt") {
    const text = await file.text();
    return { text };
  }

  if (extension === "pdf") {
    const pdfParseModule = await import("pdf-parse");
    const pdfParse = (pdfParseModule.default ?? pdfParseModule) as unknown as PdfParse;
    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = await pdfParse(buffer);

    return {
      text: parsed.text ?? "",
      pageCount: parsed.numpages,
    };
  }

  throw new Error("Unsupported file type. Upload a PDF or TXT file.");
}
