import './global.css'

export const metadata = {
    title: 'FitBot',
    description: 'A RAG Chat Bot built with Next.js and LangChain, place for all your fitness related queries'
}

import React from 'react'

const RootLayout = ({ children }) => {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}

export default RootLayout
