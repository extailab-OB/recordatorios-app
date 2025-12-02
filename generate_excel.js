import { writeFile, utils } from 'xlsx';
import { join } from 'path';

// Helper to create dates
const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const today = new Date();

// Generate dummy data
const data = [
    {
        "Razón Social": "Empresa Alpha S.A. de C.V.",
        "Tipo Contrato": "Servicios de Mantenimiento",
        "Owner": "valguzman@openbank.mx",
        "Fecha Firma": "2023-01-15",
        "Fecha Vencimiento": addDays(today, -5).toISOString().split('T')[0] // Expired 5 days ago
    },
    {
        "Razón Social": "Beta Solutions S.C.",
        "Tipo Contrato": "Licenciamiento de Software",
        "Owner": "valguzman@openbank.mx",
        "Fecha Firma": "2023-03-20",
        "Fecha Vencimiento": addDays(today, 15).toISOString().split('T')[0] // Critical (15 days)
    },
    {
        "Razón Social": "Gamma Consulting Group",
        "Tipo Contrato": "Consultoría Estratégica",
        "Owner": "valguzman@openbank.mx",
        "Fecha Firma": "2023-06-10",
        "Fecha Vencimiento": addDays(today, 45).toISOString().split('T')[0] // Urgent (45 days)
    },
    {
        "Razón Social": "Delta Logistics",
        "Tipo Contrato": "Arrendamiento de Equipo",
        "Owner": "valguzman@openbank.mx",
        "Fecha Firma": "2023-02-01",
        "Fecha Vencimiento": addDays(today, 75).toISOString().split('T')[0] // Warning (75 days)
    },
    {
        "Razón Social": "Epsilon Tech",
        "Tipo Contrato": "Soporte Técnico",
        "Owner": "valguzman@openbank.mx",
        "Fecha Firma": "2023-08-15",
        "Fecha Vencimiento": addDays(today, 120).toISOString().split('T')[0] // Safe (120 days)
    },
    {
        "Razón Social": "Zeta Construction",
        "Tipo Contrato": "Obra Civil",
        "Owner": "valguzman@openbank.mx",
        "Fecha Firma": "2022-12-01",
        "Fecha Vencimiento": addDays(today, -30).toISOString().split('T')[0] // Expired 30 days ago
    }
];

// Create workbook and worksheet
const wb = utils.book_new();
const ws = utils.json_to_sheet(data);

// Add worksheet to workbook
utils.book_append_sheet(wb, ws, "Contratos");

// Write to file
const filename = join(process.cwd(), 'datos_prueba.xlsx');
writeFile(wb, filename);

console.log(`Archivo generado exitosamente: ${filename}`);
