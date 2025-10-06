// src/components/ui/AlertMessage.js
import React from 'react';

const AlertMessage = ({ message, type = 'error' }) => {
    if (!message) return null;
    const baseStyle = "p-4 mb-4 rounded-lg text-sm font-medium";
    const styles = {
        error: "bg-red-100 text-red-700 border border-red-300",
        success: "bg-green-100 text-green-700 border border-green-300",
        info: "bg-blue-100 text-blue-700 border border-blue-300",
    };
    return <div className={`${baseStyle} ${styles[type]}`}>{message}</div>;
};

export default AlertMessage;