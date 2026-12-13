import styled, { css } from "styled-components";

const Heading = styled.h1`
    ${(props) => props.as === "h1" &&
        css`
            font-size: 4.8rem;
            margin-bottom: 3.2rem;
        `
    }
    ${(props) => props.as === "h2" &&
        css`
            font-size: 3.2rem;
            margin-bottom: 3.2rem;
        `
    }
    ${(props) => props.as === "h3" &&
        css`
            font-size: 2.4rem;
            margin-bottom: 3.2rem;
        `
    }
    ${(props) => props.as === "h4" &&
        css`
            font-size: 1.8rem;
            margin-bottom: 3.2rem;
        `
    }

    color: var(--color-grey-800);
    font-weight: 500;
    line-height: 1.5;
    margin-bottom: 1.6rem;
    
`

export default Heading