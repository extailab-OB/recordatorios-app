import React, { useCallback, useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useApp } from '../context/AppContext';

const FileUpload = () => {
    const { setColumns, setData, setMapping } = useApp();
    const [isDragging, setIsDragging] = useState(false);
    const [isUploaded, setIsUploaded] = useState(false);

    const handleFileUpload = (file) => {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

            if (data.length > 0) {
                const headers = data[0].map(h => h ? h.toString().trim() : '');

                // Auto-mapping configuration based on user requirements
                const targetMapping = {
                    proveedor: ['PROVEEDOR', 'Proveedor'],
                    razonSocial: ['RAZÓN SOCIAL', 'RAZON SOCIAL', 'Razón social'],
                    email: ['Owner', 'OWNER', 'owner'],
                    expiration: ['Fecha de terminación', 'Fecha de terminacion'],
                    tipoContrato: ['Tipo de contrato', 'Tipo contrato'],
                    fechaFirma: ['Fecha de firma'],
                    diasRestantes: ['Días de vigencia de Contrato', 'Dias de vigencia de Contrato'],
                    estatus: ['Estatus', 'Status', 'Estado', 'ESTATUS']
                };

                const newMapping = {};
                const missingColumns = [];

                // Find matching columns
                Object.entries(targetMapping).forEach(([key, possibleNames]) => {
                    const found = headers.find(h => possibleNames.some(n => n.toLowerCase() === h.toLowerCase()));
                    if (found) {
                        newMapping[key] = found;
                    } else if (key !== 'diasRestantes' && key !== 'estatus') { // Make diasRestantes and estatus optional
                        missingColumns.push(possibleNames[0]);
                    }
                });

                if (missingColumns.length > 0) {
                    alert(`⚠️ Error: El archivo no tiene el formato esperado.\n\nFaltan las siguientes columnas:\n${missingColumns.join('\n- ')}\n\nPor favor verifica tu archivo Excel.`);
                    return;
                }

                const rows = XLSX.utils.sheet_to_json(ws);

                setColumns(headers);
                setMapping(prev => ({ ...prev, ...newMapping }));
                setData(rows);
                setIsUploaded(true);

                // Reset uploaded state after animation
                setTimeout(() => setIsUploaded(false), 3000);
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleChange = (e) => {
        const file = e.target.files[0];
        handleFileUpload(file);
    };

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
            handleFileUpload(file);
        }
    }, []);

    return (
        <div
            className={`glass-panel p-12 text-center border-2 transition-all duration-300 hover-lift ${isDragging
                ? 'border-brand-end bg-gradient-to-br from-brand-start/20 to-brand-end/20 scale-105 animate-glow'
                : isUploaded
                    ? 'border-green-500 bg-green-500/10'
                    : 'border-dashed border-brand-start/40 hover:border-brand-end/60'
                }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleChange}
                style={{ display: 'none' }}
                id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-6">
                <div className={`p-6 rounded-full bg-gradient-to-br from-brand-start/20 to-brand-end/20 text-brand-end transition-all duration-500 ${isDragging ? 'scale-110 animate-pulse' : isUploaded ? 'scale-110' : 'animate-float'
                    }`}>
                    {isUploaded ? (
                        <CheckCircle size={64} className="text-green-500" />
                    ) : (
                        <Upload size={64} />
                    )}
                </div>
                <div className="space-y-3">
                    <h3 className="text-2xl font-bold gradient-text animate-fade-in">
                        {isUploaded ? '¡Archivo Cargado!' : isDragging ? 'Suelta el archivo aquí' : 'Sube tu archivo Excel'}
                    </h3>
                    <p className="text-lg text-accent-start/70 animate-fade-in">
                        {isDragging ? 'Suelta para cargar' : 'Arrastra o selecciona un archivo (.xlsx, .xls)'}
                    </p>
                </div>
                <button
                    type="button"
                    className="glass-button mt-2 flex items-center gap-3 text-lg px-8 py-4 animate-scale-in"
                    onClick={() => document.getElementById('file-upload').click()}
                >
                    <FileSpreadsheet size={24} />
                    Seleccionar Archivo
                </button>
            </label>
        </div>
    );
};

export default FileUpload;
