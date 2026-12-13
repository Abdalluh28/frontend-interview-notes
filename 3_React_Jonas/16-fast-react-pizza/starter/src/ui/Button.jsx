import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

function Button({ children, disabled, to, onClick }) {

    const className = "bg-yellow-300 hover:bg-yellow-400 rounded-full px-4 py-3 text-lg m-2 hover:cursor-pointer transition-colors duration-300 focus:outline-none focus:ring focus:ring-yellow-300 focus:ring-offset-2 tracking-wider uppercase disabled:cursor-not-allowed"

    if (to) {
        return (
            <Link
                to={to}
                className={className}
            >
                {children}
            </Link>
        )
    }

    if (onClick) {
        return (
            <button
                onClick={onClick}
                disabled={disabled}
                className={className}
            >
                {children}
            </button>
        )
    }

    return (
        <button
            disabled={disabled}
            className={className}
        >
            {children}
        </button>
    );
}

Button.propTypes = {
    children: PropTypes.node.isRequired,
    disabled: PropTypes.bool,
    to: PropTypes.string,
    onClick: PropTypes.func
};

export default Button;
