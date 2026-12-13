import React, { useEffect, useReducer } from 'react'

import Header from './components/Header'
import Main from './components/Main'
import Loader from './components/Loader'
import Error from './components/Error'
import StartScreen from './components/StartScreen'
import Question from './components/Question'
import NextButton from './components/NextButton'
import Progress from './components/Progress'
import FinishScreen from './components/FinishScreen'
import Timer from './components/Timer'
import Footer from './components/Footer'


const initialState = {
    questions: [],

    // 'loading', 'error', 'ready', 'active', 'finished'
    status: 'loading',
    index: 0,
    answer: null,
    points: 0,
    secondsRemaining: null
}

let reducer = (state, action) => {

    const question = state.questions.at(state.index)
    const timePerQuestion = 30

    switch (action.type) {
        case "setQuestions":
            return { ...state, questions: action.payload, status: 'ready', }
        case "dataFailed":
            return { ...state, status: 'error' }
        case "start":
            return { ...state, status: 'active', secondsRemaining: state.questions.length * timePerQuestion }
        case "newAnswer":
            return {
                ...state,
                answer: action.payload,
                points: action.payload === question.correctOption ? state.points + question.points : state.points
            }
        case "nextQuestion":
            return { 
                ...state, 
                index: state.index + 1, 
                answer: null,
                status: state.index + 1 === state.questions.length ? 'finished' : 'active'
            }
        case "finish":
            return { ...state, status: 'finished' }
        case "tick":
            return {
                ...state,
                secondsRemaining: state.secondsRemaining >= 0 ? state.secondsRemaining - 1 : 0,
                status: state.secondsRemaining === 0 ? 'finished' : state.status
            }
        case "restart":
            return { ...initialState, questions: state.questions, status: 'ready' }
        default:
            throw new Error('Unknown action')
    }
}

function App() {

    const [{ questions, status, index, answer, points, secondsRemaining }, dispatch] = useReducer(reducer, initialState);

    const numQuestions = questions.length;
    const maxPossiblePoints = questions.reduce((acc, curr) => acc + curr.points, 0);

    useEffect(() => {
        let fetchQuestions = async () => {
            let res = await fetch(`http://localhost:9000/questions`);
            if (!res.ok) return dispatch({ type: 'dataFailed' })
            let data = await res.json();
            dispatch({ type: 'setQuestions', payload: data })
        }


        fetchQuestions();
    }, [])


    return (
        <div className='app'>
            <Header />

            <Main>

                {status === 'loading' && <Loader />}
                {status === 'error' && <Error />}
                {status === 'ready' && <StartScreen numQuestions={numQuestions} dispatch={dispatch} />}
                {status === 'active' && index < numQuestions && (
                    <>
                        <Progress points={points} numQuestions={numQuestions} index={index} maxPossiblePoints={maxPossiblePoints} />
                        <Question question={questions[index]} dispatch={dispatch} answer={answer} />
                        <Footer>
                            {answer !== null && <NextButton dispatch={dispatch} numQuestions={numQuestions} index={index} />}
                            <Timer secondsRemaining={secondsRemaining} dispatch={dispatch} />
                        </Footer>
                    </>
                )}
                {status === 'finished' && <FinishScreen points={points} maxPossiblePoints={maxPossiblePoints} dispatch={dispatch} />}
            </Main>
        </div>
    )
}

export default App