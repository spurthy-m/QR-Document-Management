
import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import './App.css'

function App() {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(false)

  // Backend connection
  const BACKEND_URL = 'http://localhost:5000'

  // Test backend connection
  async function testBackend() {
    try {
      const response = await fetch(`${BACKEND_URL}/`)

      if (!response.ok) {
        throw new Error('Backend is not responding correctly.')
      }

      const message = await response.text()
      alert(message)
    } catch (error) {
      alert('Backend connection failed! Please check your server.')
    }
  }

  // Upload document
  async function handleSubmit(event) {
    event.preventDefault()

    if (!title.trim() || !category || !selectedFile) {
      alert('Please fill in all fields.')
      return
    }

    const formData = new FormData()
    formData.append('document', selectedFile)

    try {
      setLoading(true)

      const response = await fetch(`${BACKEND_URL}/upload`, {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Upload failed.')
      }

      const newDocument = {
        id: Date.now(),
        title: title.trim(),
        category,
        fileName: result.originalName,
        storedName: result.fileName,
        url: `${BACKEND_URL}/uploads/${encodeURIComponent(result.fileName)}`,
      }

      setDocuments((previous) => [...previous, newDocument])

      setTitle('')
      setCategory('')
      setSelectedFile(null)
      event.target.reset()

      alert('Document uploaded successfully!')
    } catch (error) {
      alert(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  // Delete document from the displayed list
  function handleDelete(id) {
    setDocuments((previous) =>
      previous.filter((item) => item.id !== id)
    )
  }

  return (
    <div className="app-container">
      <header>
        <h1>QR Document Management</h1>
        <p>Upload, manage and access your documents easily.</p>
      </header>

      <button type="button" onClick={testBackend}>
        Test Backend Connection
      </button>

      <div className="upload-card">
        <h2>Upload Your Document</h2>

        <p className="card-description">
          Add your document details below.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Document Title</label>

          <input
            type="text"
            placeholder="Enter document title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <label>Category</label>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">Select Category</option>
            <option value="Personal">Personal</option>
            <option value="Education">Education</option>
            <option value="Work">Work</option>
            <option value="Other">Other</option>
          </select>

          <label>Select Document</label>

          <input
            type="file"
            accept=".pdf,image/*"
            onChange={(event) =>
              setSelectedFile(event.target.files[0] || null)
            }
          />

          {selectedFile && (
            <p className="file-name">
              Selected: {selectedFile.name}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Uploading...' : 'Submit Document'}
          </button>
        </form>
      </div>

      <div className="documents-section">
        <h2>My Documents ({documents.length})</h2>

        {documents.length === 0 ? (
          <p>No documents uploaded yet.</p>
        ) : (
          documents.map((doc) => (
            <div className="document-item" key={doc.id}>
              <h3>{doc.title}</h3>

              <p>Category: {doc.category}</p>
              <p>File: {doc.fileName}</p>

              <div className="qr-container">
                <h4>Document QR Code</h4>
                <QRCodeSVG value={doc.url} size={150} />
              </div>

              <div className="document-actions">
                <button
                  type="button"
                  onClick={() =>
                    window.open(
                      doc.url,
                      '_blank',
                      'noopener,noreferrer'
                    )
                  }
                >
                  Preview
                </button>

                <a
                  href={doc.url}
                  download={doc.fileName}
                  className="download-button"
                >
                  Download
                </a>

                <button
                  type="button"
                  className="delete-button"
                  onClick={() => handleDelete(doc.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default App
