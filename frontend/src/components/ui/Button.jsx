// src/components/ui/Button.js
import React from 'react';

const Button = ({ children, onClick, disabled = false, className = '', variant = 'primary', type = 'button' }) => {
    let style = 'bg-indigo-600 hover:bg-indigo-700 text-white';
    if (variant === 'secondary') {
        style = 'bg-gray-200 hover:bg-gray-300 text-gray-800 border border-gray-300';
    } else if (variant === 'danger') {
        style = 'bg-red-500 hover:bg-red-600 text-white';
    }

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`py-2 px-4 rounded-lg font-semibold transition duration-150 ease-in-out shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${style} ${className}`}
        >
            {children}
        </button>
    );
};

export default Button;