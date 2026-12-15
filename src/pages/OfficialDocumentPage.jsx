import { useState } from 'react'
import { ArrowLeft, Download, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { documentBrand } from '../data/officialDocuments'
import { downloadDocumentPdf } from '../utils/downloadDocumentPdf'
import './OfficialDocumentPage.css'

export default function OfficialDocumentPage({ document }) {
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  const downloadPdf = async () => {
    setDownloading(true)
    setDownloadError('')
    try {
      await downloadDocumentPdf(document)
    } catch (error) {
      console.error(`Unable to generate ${document.title} PDF:`, error)
      setDownloadError('The PDF could not be generated. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <section className="utility-page official-document-page">
      <header className="utility-heading official-document-heading">
        <span className="eyebrow-cosmic">{documentBrand.event} · OFFICIAL DOCUMENT</span>
        <h1>{document.title}</h1>
        <p>{documentBrand.hackathon} · {documentBrand.tagline}</p>
        <div className="official-document-actions">
          <Link className="outline-button" to="/about"><ArrowLeft aria-hidden="true" size={17} />About TECHALFA 2.0</Link>
          <button className="gold-button" type="button" onClick={downloadPdf} disabled={downloading}>
            {downloading
              ? <LoaderCircle className="button-spinner" aria-hidden="true" size={17} />
              : <Download aria-hidden="true" size={17} />}
            {downloading ? 'GENERATING PDF…' : 'DOWNLOAD PDF'}
          </button>
        </div>
        {downloadError && <p className="utility-error" role="alert">{downloadError}</p>}
      </header>

      <article className="utility-card official-document-content">
        <div className="official-document-cover">
          <span>{documentBrand.event}</span>
          <h2>{document.name}</h2>
          <p>{documentBrand.tagline}</p>
        </div>
        <p className="official-document-introduction">{document.introduction}</p>
        <div className="official-document-sections">
          {document.sections.map((section, index) => (
            <section className="official-document-section" key={section.title}>
              <h2><span>{String(index + 1).padStart(2, '0')}</span>{section.title}</h2>
              <ol>
                {section.items.map(item => <li key={item}>{item}</li>)}
              </ol>
            </section>
          ))}
        </div>
        <footer className="official-document-end">
          <strong>{documentBrand.event}</strong>
          <span>{documentBrand.hackathon}</span>
          <em>{documentBrand.tagline}</em>
          <span>Official Event Document</span>
        </footer>
      </article>
    </section>
  )
}
