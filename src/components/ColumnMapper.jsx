import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowRight } from 'lucide-react';

const ColumnMapper = () => {
    const { columns, mapping, setMapping } = useApp();

    const handleChange = (field, value) => {
        setMapping(prev => ({ ...prev, [field]: value }));
    };

    if (columns.length === 0) return null;

    const renderSelect = (label, field) => (
        <div className="space-y-2">
            <label className="text-sm text-highlight/70">{label}</label>
            <select
                className="glass-input bg-slate-800"
                value={mapping[field]}
                onChange={(e) => handleChange(field, e.target.value)}
            >
                <option value="">Seleccionar columna...</option>
                {columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                ))}
            </select>
        </div>
    );

    return (
        <div className="glass-panel p-6 mt-6 animate-fade-in">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-highlight">
                <span className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-sm text-white">2</span>
                Mapeo de Columnas
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {renderSelect('Columna de Owner (Email)', 'email')}
                {renderSelect('Razón Social', 'razonSocial')}
                {renderSelect('Tipo de Contrato', 'tipoContrato')}
                {renderSelect('Fecha de Firma', 'fechaFirma')}
                {renderSelect('Fecha de Terminación', 'expiration')}
            </div>

            <div className="mt-8 flex justify-end">
                <button
                    disabled={!mapping.email || !mapping.expiration || !mapping.razonSocial || !mapping.tipoContrato}
                    onClick={() => window.dispatchEvent(new CustomEvent('mapping-confirmed'))}
                    className="glass-button flex items-center gap-2 bg-brand/20 hover:bg-brand/40 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Continuar al Dashboard
                    <ArrowRight size={18} />
                </button>
            </div>
        </div>
    );
};

export default ColumnMapper;
