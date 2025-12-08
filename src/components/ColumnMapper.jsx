import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const ColumnMapper = () => {
    const { columns, mapping, setMapping } = useApp();

    const handleChange = (field, value) => {
        setMapping(prev => ({ ...prev, [field]: value }));
    };

    if (columns.length === 0) return null;

    const isComplete = mapping.email && mapping.expiration && mapping.razonSocial && mapping.tipoContrato;
    const completionPercentage = [mapping.email, mapping.razonSocial, mapping.tipoContrato, mapping.fechaFirma, mapping.expiration]
        .filter(Boolean).length * 20;

    const renderSelect = (label, field, icon) => {
        const isSelected = !!mapping[field];

        return (
            <div className="space-y-3 animate-fade-in">
                <label className="text-sm font-semibold text-accent-start/90 flex items-center gap-2">
                    {icon}
                    {label}
                    {isSelected && <CheckCircle2 size={16} className="text-green-500 animate-scale-in" />}
                </label>
                <select
                    className={`glass-input bg-slate-800/80 transition-all duration-300 ${isSelected ? 'border-green-500/50 bg-green-500/5' : ''
                        }`}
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
    };

    return (
        <div className="glass-panel p-8 mt-8 animate-slide-in-right glow-border">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-2xl font-bold gradient-text">Mapeo de Columnas</h3>
                    <p className="text-sm text-accent-start/60 mt-1">Configura las columnas de tu archivo</p>
                </div>
                <div className="text-right">
                    <div className="text-3xl font-bold gradient-text-accent">{completionPercentage}%</div>
                    <div className="text-xs text-accent-start/60">Completado</div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-8 h-2 bg-slate-800/50 rounded-full overflow-hidden">
                <div
                    className="h-full bg-gradient-to-r from-brand-start to-brand-end transition-all duration-500 ease-out"
                    style={{ width: `${completionPercentage}%` }}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {renderSelect('Owner (Email)', 'email', <span className="text-brand-end">📧</span>)}
                {renderSelect('Razón Social', 'razonSocial', <span className="text-brand-end">🏢</span>)}
                {renderSelect('Tipo de Contrato', 'tipoContrato', <span className="text-brand-end">📄</span>)}
                {renderSelect('Fecha de Firma', 'fechaFirma', <span className="text-brand-end">✍️</span>)}
                {renderSelect('Fecha de Terminación', 'expiration', <span className="text-brand-end">📅</span>)}
            </div>

            <div className="flex justify-end">
                <button
                    disabled={!isComplete}
                    onClick={() => window.dispatchEvent(new CustomEvent('mapping-confirmed'))}
                    className={`glass-button flex items-center gap-3 text-lg px-8 py-4 transition-all duration-300 ${isComplete ? 'animate-glow' : 'opacity-50 cursor-not-allowed'
                        }`}
                >
                    Continuar al Dashboard
                    <ArrowRight size={20} className={isComplete ? 'animate-pulse' : ''} />
                </button>
            </div>
        </div>
    );
};

export default ColumnMapper;
