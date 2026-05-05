import { useEffect, useState } from 'react'

export const useTypingEffect = (text: string, speed = 8): string => {
  const [output, setOutput] = useState('')

  useEffect(() => {
    let i = 0
    const interval = window.setInterval(() => {
      i += 1
      setOutput(text.slice(0, i))
      if (i >= text.length) {
        window.clearInterval(interval)
      }
    }, speed)

    return () => window.clearInterval(interval)
  }, [text, speed])

  return output
}
