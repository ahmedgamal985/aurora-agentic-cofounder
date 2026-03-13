/**
 * Extract plain text from PDF or DOCX in the browser.
 * Used by Contract Checker for file upload.
 */

export async function extractTextFromFile (file: File): Promise<string> {
  const name = (file.name || '').toLowerCase()
  const arrayBuffer = await file.arrayBuffer()

  if (name.endsWith('.pdf')) {
    return extractTextFromPdf(arrayBuffer)
  }
  if (name.endsWith('.docx') || name.endsWith('.doc')) {
    return extractTextFromDocx(arrayBuffer)
  }
  throw new Error('Unsupported format. Use PDF or DOCX.')
}

async function extractTextFromPdf (arrayBuffer: ArrayBuffer): Promise<string> {
  const pdfjs = await import('pdfjs-dist')
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise
  const numPages = pdf.numPages
  const parts: string[] = []
  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i)
    const textContent = await page.getTextContent()
    const text = (textContent.items as { str?: string }[]).map((item) => item.str || '').join(' ')
    parts.push(text)
  }
  return parts.join('\n\n').trim() || '(No text could be extracted from this PDF.)'
}

async function extractTextFromDocx (arrayBuffer: ArrayBuffer): Promise<string> {
  const mammoth = await import('mammoth')
  const result = await mammoth.extractRawText({ arrayBuffer })
  return (result.value || '').trim() || '(No text could be extracted from this document.)'
}
