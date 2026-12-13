import styled, { css } from "styled-components";

const Row = styled.div`
    display: flex;
    ${props => props.type === "horizontal" && css`
        justify-content: space-between;
        align-items: center;
        gap: 2.4rem;
    `}
    ${props => props.type === "vertical" && css`
        flex-direction: column;
        gap: 2.4rem;
    `}
`


export default Row