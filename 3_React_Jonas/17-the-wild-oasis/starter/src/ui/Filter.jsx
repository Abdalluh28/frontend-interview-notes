import styled, { css } from "styled-components";

const StyledFilter = styled.div`
  border: 1px solid var(--color-grey-100);
  background-color: var(--color-grey-0);
  box-shadow: var(--shadow-sm);
  border-radius: var(--border-radius-sm);
  padding: 0.4rem;
  display: flex;
  gap: 0.4rem;
`;

const FilterButton = styled.button`
  background-color: var(--color-grey-0);
  border: none;

  ${(props) =>
        props.active &&
        css`
      background-color: var(--color-brand-600);
      color: var(--color-brand-50);
    `}

  border-radius: var(--border-radius-sm);
  font-weight: 500;
  font-size: 1.4rem;
  /* To give the same height as select */
  padding: 0.44rem 0.8rem;
  transition: all 0.3s;

  &:hover:not(:disabled) {
    background-color: var(--color-brand-600);
    color: var(--color-brand-50);
  }
`;


import React, { useState } from 'react'
import { useSearchParams } from "react-router-dom";

export default function Filter({ filterField, options }) {

    const [searchParams, setSearchParams] = useSearchParams();
    const [activeButton, setActiveButton] = useState(searchParams.get(filterField) || options[0].value);

    let hanldeFilter = (val) => {
        if (val === 'all') {
            searchParams.delete(filterField);
        } else {
            searchParams.set(filterField, val);
        }
        setActiveButton(val);
        if (searchParams.get('currentPage')) {
            searchParams.set('currentPage', 1);
        }
        setSearchParams(searchParams);
    }


    return (
        <StyledFilter>
            {options.map(option => (
                <FilterButton
                    key={option.value}
                    onClick={() => hanldeFilter(option.value)}
                    active={activeButton === option.value}
                    disabled={activeButton === option.value}
                >
                    {option.label}
                </FilterButton>
            ))}
        </StyledFilter>
    )
}
