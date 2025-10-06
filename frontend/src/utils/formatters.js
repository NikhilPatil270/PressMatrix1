// src/utils/formatters.js

export const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
};

export const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
};

export const getRoleDisplayName = (role) => {
    const roles = {
        admin: 'Admin',
        manufacturer: 'Manufacturer',
        district_distributor: 'District Distributor',
        area_distributor: 'Area Distributor',
        vendor: 'Vendor',
    };
    return roles[role] || role;
};