import PromptSuggestionButton from './PromptSuggestionButton'

type PromptSuggestionsRowProps = {
    onPromptClick: (prompt: string) => void
}

const PromptSuggestionsRow = ({ onPromptClick }: PromptSuggestionsRowProps) => {

    const prompt = [
        "What are some good exercises for building muscle?",
        "How can I improve my cardiovascular endurance?",
        "What are some healthy meal options for weight loss?",
        "What are some effective ways to reduce stress and improve mental health?"
    ]


    return (
        <div className="prompt-suggestions-row">
            {prompt.map((suggestion) => (
                <PromptSuggestionButton
                    key={`Suggestion-${suggestion}`}
                    text={suggestion}
                    onClick={()=>onPromptClick(suggestion)}
                />
            ))}
        </div>
    )
}

export default PromptSuggestionsRow
