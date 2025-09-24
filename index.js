import express from 'express'
import cors from 'cors'
import path from 'path'
import fs from 'fs'

const app = express()
const PORT = 3456
const BASE_PATH = '/mnt/usb/PRIVATE/M4ROOT/CLIP'

// 👇 CORS abierto
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200)
  }
  next()
})



// API listar archivos
app.get('/api/files', (req, res) => {
  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    return entries.flatMap(entry => {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) return walk(fullPath)
      return {
        name: entry.name,
        relpath: path.relative(BASE_PATH, fullPath),
        url: '/files/' + path.relative(BASE_PATH, fullPath).replace(/\\/g, '/'),
        size: fs.statSync(fullPath).size,
        mtime: Math.floor(fs.statSync(fullPath).mtimeMs / 1000)
      }
    })
  }
  const items = walk(BASE_PATH)
  res.json({ items })
})

// Servir archivos
app.use('/files', express.static(BASE_PATH))

// Servir frontend si existe
app.use(express.static('./frontend_react/dist'))

app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
)
