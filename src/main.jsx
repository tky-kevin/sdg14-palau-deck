import { createRoot } from 'react-dom/client'
import App from './App'
import { captureSource } from './deck/notesFile'
import './index.css'

// 在 React 掛載、改動 DOM 之前保留一份乾淨的 HTML，供「儲存到檔案」匯出使用。
captureSource()

createRoot(document.getElementById('root')).render(<App />)