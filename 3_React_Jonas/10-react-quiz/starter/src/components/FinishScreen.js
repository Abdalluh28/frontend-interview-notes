function FinishScreen({ dispatch, points, maxPossiblePoints }) {

    const percentage = Math.floor((points / maxPossiblePoints) * 100);


    return (
        <>
            <p className="result">
                You scored <strong>{points}</strong> out of {maxPossiblePoints} ({percentage}%)
            </p>
            <button className="btn btn-ui" onClick={() => dispatch({type: 'restart'})} >
                Restart
            </button>
        </>
    )
}

export default FinishScreen
