import React, { useState } from 'react'
import PropTypes from 'prop-types'

const containerStyle = {
    display: "flex",
    alignItems: "center",
    gap: "16px",
};

const starContainerStyle = {
    display: "flex",
};

StarRating.propTypes = {
    maxRating: PropTypes.number,
    // if passed any thing other than number, it will get an warning
} 


export default function StarRating({ maxRating = 5 }) {

    const [rating, setRating] = useState(0)
    const [tempRating, setTempRating] = useState(0)


    return (
        <div style={containerStyle}>
            <div style={starContainerStyle}>
                {Array.from({ length: maxRating }, (_, i) => (
                    <Star key={i} onRateChange={() => setRating(i + 1)} full={tempRating ? tempRating > i : rating > i} 
                    onhoverIn={() => setTempRating(i + 1)} onHoverOut={() => setTempRating(0)} />
                ))}
            </div>
            <p>
                {tempRating || rating || ""}
            </p>
        </div>
    )
}

function Star({ full, onRateChange, onhoverIn, onHoverOut }) {

    let imgStyle = {
        width: "24px",
        height: "24px",
        cursor: "pointer",
        gap: "4px",
    }
    
    return (
        <span onClick={onRateChange} onMouseEnter={onhoverIn} onMouseLeave={onHoverOut}>
            {full ? (
                <img src='./star-svgrepo-com.svg' alt='star' style={imgStyle} />
            ) : (
                <img src='./star-svgrepo-com (1).svg' alt='star' style={imgStyle} />
            )}
        </span>
    )
}