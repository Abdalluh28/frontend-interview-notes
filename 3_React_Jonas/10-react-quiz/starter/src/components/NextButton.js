import React from 'react'

export default function NextButton({ dispatch, numQuestions, index }) {
    return (
        <button className='btn btn-ui'
            onClick={() => dispatch({ type: 'nextQuestion' })}
        >
            {index < numQuestions - 1 ? 'Next' : 'Finish'}
        </button>
    )
}
