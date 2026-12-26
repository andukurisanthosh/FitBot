import React from 'react'
import type { UIMessage } from 'ai'

type BubbleProps = {
  message: UIMessage
}

const Bubble = ({ message }: BubbleProps) => {
  const { id, role, parts } = message
  const prompt = parts
    .flatMap((part) => part.type === 'text' ? [part.text] : [])
    .join('')

  return (
    <div className={`bubble ${role === 'user' ? 'user-bubble' : 'assistant-bubble'}`}>
      <span key={id}>{prompt}</span>
    </div>
  )
}

export default Bubble
