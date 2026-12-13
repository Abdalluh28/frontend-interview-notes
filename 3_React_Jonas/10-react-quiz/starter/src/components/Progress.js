import React from 'react'

export default function Progress({ points, numQuestions, index, maxPossiblePoints }) {
    return (
        <header className="progress">
            <progress max={numQuestions - 1} value={index} />

            <p>
                Question <strong> {index + 1} </strong> / {numQuestions}
            </p>

            <p>
                <strong> {points} </strong> / {maxPossiblePoints}
            </p>
        </header>
    )
}
