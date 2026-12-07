import { useEffect, useState } from 'react'
import Deck from './deck/Deck'
import PrintDeck from './deck/PrintDeck'

export default function App() {
  const [print, setPrint] = useState(() => location.hash === '#print')
  useEffect(() => {
    const onHash = () => setPrint(location.hash === '#print')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return print ? <PrintDeck /> : <Deck />
}
