import React, { useEffect, useState } from 'react'
import axios from 'axios'
import './style.css'


const apiUrl = import.meta.env.MODE === 'development'
  ? 'http://localhost:3456'
  : ''

export default function App() {
  const [files, setFiles] = useState([])
  const [selected, setSelected] = useState([])
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    axios.get(apiUrl + '/api/files')
      .then(res => {
        console.log('📂 API response:', res.data)
        setFiles(res.data.items)
      })
      .catch(err => console.error('❌ Error fetching files:', err))
  }, [])

  const downloadSelected = () => {
    console.log('⬇️ Downloading selected:', selected)
    selected.forEach(url => {
      const link = document.createElement('a')
      link.href = apiUrl + url
      link.download = url.split('/').pop()
      link.click()
    })
  }

  const renderPreview = () => {
    if (!preview) return <p>No file selected</p>
    console.log('👁️ Previewing file:', preview)

    if (preview.name.match(/\.(mp4|mkv)$/i)) {
      return <video src={apiUrl + preview.url} controls autoPlay style={{width:'100%'}} />
    }
    if (preview.name.match(/\.(jpg|jpeg|png|gif)$/i)) {
      return <img src={apiUrl + preview.url} alt={preview.name} style={{width:'100%'}} />
    }
    return <pre>Preview not available</pre>
  }

  const toggleSelect = (file) => {
    setSelected(prev => {
      const updated = prev.includes(file.url)
        ? prev.filter(f => f !== file.url)
        : [...prev, file.url]
      console.log('✅ Selection changed:', updated)
      return updated
    })
  }

  const selectAll = () => {
    if (selected.length === files.length) {
      console.log('🚫 Deselecting all')
      setSelected([])
    } else {
      const all = files.map(f => f.url)
      console.log('✔️ Selecting all:', all)
      setSelected(all)
    }
  }

  const renderIcon = (file) => {
    if (file.name.match(/\.(mp4|mkv|avi)$/i)) return '🎬'
    if (file.name.match(/\.(jpg|jpeg|png|gif)$/i)) return '🖼️'
    return '📄'
  }

  return (
    <div className="drive">
      <div className="sidebar">
        <h2>Preview</h2>
        {renderPreview()}
      </div>

      <div className="main">
        <div className="actions">
          <button onClick={selectAll}>Select All</button>
          <button onClick={downloadSelected} disabled={!selected.length}>
            Download Selected
          </button>
        </div>

        <div className="grid">
          {files.map(file => (
            <div
              key={file.url}
              className={`file ${selected.includes(file.url) ? 'selected' : ''}`}
              onClick={() => setPreview(file)}
            >
              <span
                className="icon"
                onClick={(e) => { e.stopPropagation(); toggleSelect(file) }}
              >
                {renderIcon(file)}
              </span>
              <p>{file.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
