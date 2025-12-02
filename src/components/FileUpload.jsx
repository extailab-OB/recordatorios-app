import React, { useCallback } from 'react';
import { Upload, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useApp } from '../context/AppContext';

const FileUpload = () => {
    const { setColumns, setData } = useApp();

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

            if (data.length > 0) {
                const headers = data[0];

                // Validation of expected headers
                const expectedHeaders = [
                    'Proveedor', 'Area', 'Razón social', 'Tipo contrato',
                    'Objeto Contrato', 'Firma de terminación', 'Fecha de firma',
                    'Vigencia', 'Dias de vigencia de contrato', 'Owner'
                ];

                const missing = expectedHeaders.filter(h => !headers.includes(h));

                if (missing.length > 0) {
                    alert(`⚠️ Advertencia: Al archivo le faltan las siguientes columnas recomendadas:\n\n${missing.join(', ')}\n\nPor favor verifica tu archivo.`);
                }

                const rows = XLSX.utils.sheet_to_json(ws); // Parse again to get object array

                setColumns(headers);
                setData(rows);
            }
        };
        reader.readAsBinaryString(file);
    };

    return (
        <div className="glass-panel p-8 text-center border-dashed border-2 border-brand/30 hover:border-brand/60 transition-colors">
            <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-4">
                <div className="p-4 rounded-full bg-brand/10 text-brand">
                    <Upload size={48} />
                </div>
                <div>
                    <h3 className="text-xl font-semibold mb-2 text-highlight">Sube tu archivo Excel</h3>
                    <p className="text-highlight/60">Arrastra o selecciona un archivo (.xlsx)</p>
                </div>
                <div className="glass-button mt-4 flex items-center gap-2 bg-brand hover:bg-brand-light text-white shadow-[0_0_15px_rgba(140,0,60,0.4)]">
                    <FileSpreadsheet size={18} />
                    Seleccionar Archivo
                </div>
            </label>
        </div>
    );
};

export default FileUpload;
