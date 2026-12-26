'use client'

import Image from 'next/image';
import logo from './Assets/logo2.jpg'
import { type FormEvent, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import PromptSuggestionsRow from './Components/PromptSuggestionsRow';
import LoadingBubble from './Components/LoadingBubble';
import Bubble from './Components/Bubble';

const Home = () => {
    const [inputValue, setInputValue] = useState('')
    const { messages, sendMessage, status, error } = useChat()
  

    const NoMessages = !messages || messages.length === 0;
    const isLoading = status === 'submitted' || status === 'streaming';

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const text = inputValue.trim()
        if (!text) return

        sendMessage({ text })
        setInputValue('')
    }

    const handlePromptClick = (prompt: string) => {
        sendMessage({ text: prompt })
    }

    return (
        <main>
            <Image src={logo} width={250} alt="FitBot Logo" />
            <section className = {NoMessages ? "" : "populated"}>
                {NoMessages ? (
                    <>

                        <p className="Starter-text">
                            Ask FitBot anything about workouts, nutrition, exercise form,
                            recovery, and healthy lifestyle habits. Get clear, practical
                            fitness guidance whenever you need it.
                        </p>
                        <br />
                        <PromptSuggestionsRow onPromptClick={handlePromptClick} />

                    </>
                )
                    : (
                        <>
                            {messages.map((message, index) => (<Bubble key={`message-${index}`} message={message} />))}
                           
                            {isLoading && <LoadingBubble />}
                            {error && <p role="alert">Unable to get a response: {error.message}</p>}
                        </>
                    )}
                
            </section>
            <form onSubmit={handleSubmit}>
                    <input
                        className="question-box"
                        onChange={(event) => setInputValue(event.target.value)}
                        value={inputValue}
                        disabled={status === 'submitted' || status === 'streaming'}
                        placeholder="Ask FitBot..."
                    />
                    <input type="submit" />
                </form>
        </main>
    )
}

export default Home
