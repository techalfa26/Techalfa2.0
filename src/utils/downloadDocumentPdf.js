import { documentBrand } from '../data/officialDocuments'

let pdfLibraryPromise

export async function createDocumentPdfBlob(document) {
  if (!pdfLibraryPromise) {
    pdfLibraryPromise = Promise.all([
      import('pdfmake/build/pdfmake.js'),
      import('pdfmake/build/vfs_fonts.js'),
    ]).then(([pdfModule, fontModule]) => {
      const pdfMake = pdfModule.default
      pdfMake.addVirtualFileSystem(fontModule.default)
      return pdfMake
    }).catch(error => {
      pdfLibraryPromise = undefined
      throw error
    })
  }

  const pdfMake = await pdfLibraryPromise
  const definition = {
    info: {
      title: document.name,
      author: 'TechAlfa India',
      subject: 'Official TECHALFA 2.0 event document',
    },
    pageSize: 'A4',
    pageMargins: [48, 62, 48, 52],
    defaultStyle: {
      font: 'Roboto',
      fontSize: 9,
      color: '#263347',
      lineHeight: 1.3,
    },
    styles: {
      brand: { fontSize: 10, bold: true, color: '#004ac6', characterSpacing: 1.2 },
      event: { fontSize: 8, color: '#64748b', margin: [0, 3, 0, 0] },
      title: { fontSize: 21, bold: true, color: '#0b1c30', margin: [0, 0, 0, 8] },
      tagline: { fontSize: 10, italics: true, color: '#475569', margin: [0, 0, 0, 12] },
      introduction: { fontSize: 9, color: '#475569', margin: [0, 0, 0, 14] },
      section: { fontSize: 12, bold: true, color: '#004ac6', margin: [0, 12, 0, 5] },
      item: { margin: [0, 0, 0, 3] },
    },
    header: (currentPage) => currentPage === 1 ? null : ({
      margin: [48, 24, 48, 0],
      columns: [
        { text: documentBrand.event, style: 'brand' },
        { text: document.title, alignment: 'right', color: '#64748b', fontSize: 8 },
      ],
      columnGap: 12,
    }),
    footer: (currentPage, pageCount) => ({
      margin: [48, 0, 48, 22],
      columns: [
        { text: documentBrand.tagline, color: '#64748b', fontSize: 8 },
        { text: `${currentPage} / ${pageCount}`, alignment: 'right', color: '#64748b', fontSize: 8 },
      ],
    }),
    content: [
      { text: documentBrand.event, style: 'brand' },
      { text: documentBrand.hackathon, style: 'event' },
      { text: document.title, style: 'title', margin: [0, 10, 0, 2] },
      { text: document.name, style: 'tagline' },
      { text: document.introduction, style: 'introduction' },
      ...document.sections.flatMap((section, index) => [
        { text: `${index + 1}. ${section.title}`, style: 'section', keepWithNext: true },
        { ol: section.items.map(item => ({ text: item, style: 'item' })), margin: [0, 0, 0, 2] },
      ]),
      { text: documentBrand.event, style: 'brand', alignment: 'center', margin: [0, 20, 0, 0] },
      { text: documentBrand.tagline, alignment: 'center', color: '#64748b', fontSize: 9, margin: [0, 3, 0, 0] },
    ],
  }

  return pdfMake.createPdf(definition).getBlob()
}

export async function downloadDocumentPdf(document) {
  const blob = await createDocumentPdfBlob(document)
  const url = URL.createObjectURL(blob)
  const anchor = window.document.createElement('a')
  anchor.href = url
  anchor.download = document.filename
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
