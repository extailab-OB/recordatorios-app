const fs = require('fs');
const path = require('path');

const headers = [
    'Proveedor', 'Area', 'Razón social', 'Tipo contrato',
    'Objeto Contrato', 'Firma de terminación', 'Fecha de firma',
    'Vigencia', 'Dias de vigencia de contrato', 'Owner'
];

const formatDate = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
};

const data = [headers.join(',')];
const baseDate = new Date();

const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

// Helper to generate rows
const generateRows = (count, startDayRange, endDayRange, type) => {
    for (let i = 0; i < count; i++) {
        const daysDiff = Math.floor(Math.random() * (endDayRange - startDayRange + 1)) + startDayRange;
        const endDate = addDays(baseDate, daysDiff);
        const startDate = addDays(endDate, -365);

        const row = [
            `Proveedor ${type} ${i + 1}`,
            'IT',
            `Empresa ${type} S.A. ${i + 1}`,
            'Servicios',
            'Mantenimiento',
            formatDate(endDate),
            formatDate(startDate),
            '1 año',
            daysDiff,
            `test_${type.toLowerCase()}@example.com`
        ];
        data.push(row.join(','));
    }
};

// Generate data
generateRows(5, -100, -1, 'Vencido');
generateRows(5, 1, 29, 'Critico');
generateRows(5, 30, 60, 'Urgente');
generateRows(5, 61, 90, 'Atencion');
generateRows(5, 91, 365, 'Seguro');

// Write file
fs.writeFileSync('datos_prueba_recordatorios.csv', data.join('\n'), 'utf8');
console.log('CSV file created: datos_prueba_recordatorios.csv');
