import React, { useState, useEffect } from 'react';
import { Save, Settings, FileSpreadsheet, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ConfigPanel = ({ onResetStep }) => {
    const { settings, setSettings, emailTemplate, setEmailTemplate } = useApp();
    const [localCc, setLocalCc] = useState('');
    const [localTemplate, setLocalTemplate] = useState('');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setLocalCc(settings.ccEmails || '');
        setLocalTemplate(emailTemplate || '');
    }, [settings, emailTemplate]);

    const handleSave = () => {
        setSettings(prev => ({ ...prev, ccEmails: localCc }));
        setEmailTemplate(localTemplate);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleClearHistory = async () => {
        if (window.confirm('¿Estás seguro de que quieres borrar TODO el historial de correos enviados? Esta acción no se puede deshacer.')) {
            try {
                const response = await fetch('http://localhost:5000/email-logs', { method: 'DELETE' });
                if (response.ok) {
                    alert('Historial borrado correctamente.');
                } else {
                    alert('Error al borrar el historial.');
                }
            } catch (error) {
                console.error('Error clearing logs:', error);
                alert('Error de conexión al borrar el historial.');
            }
        }
    };

    return (
        <div className="glass-panel p-8 animate-fade-in h-full flex flex-col overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center mb-8 border-b border-slate-700/50 pb-6">
                <div>
                    <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                        <Settings className="text-brand" size={32} />
                        Configuración del Sistema
                    </h2>
                    <p className="text-slate-400 mt-2">Personaliza el comportamiento de los envíos y gestiona los datos.</p>
                </div>
            </div>

            <div className="space-y-8 max-w-4xl">
                {/* CC Emails Section */}
                <div className="space-y-4">
                    <label className="text-lg font-medium text-highlight block">
                        Correos en Copia (CC) por defecto
                    </label>
                    <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
                        <p className="text-sm text-slate-400 mb-3">
                            Estos correos se añadirán automáticamente al campo "CC" de todos los correos que envíes.
                            <br />Separa las direcciones con comas (ej: <code>jefe@banco.com, auditoria@banco.com</code>).
                        </p>
                        <textarea
                            value={localCc}
                            onChange={(e) => setLocalCc(e.target.value)}
                            className="w-full h-24 bg-slate-950/80 border border-slate-700 rounded-lg p-4 text-white focus:border-brand focus:ring-1 focus:ring-brand/50 transition-all resize-none font-mono text-base leading-relaxed"
                            placeholder="ejemplo@banco.com, otro@banco.com"
                        />
                    </div>
                </div>

                {/* Email Template Section */}
                <div className="space-y-4">
                    <label className="text-lg font-medium text-highlight block">
                        Plantilla del Cuerpo del Correo
                    </label>
                    <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
                        <p className="text-sm text-slate-400 mb-3">
                            Define el mensaje base. Variables disponibles: <span className="text-brand font-mono">{'{razonSocial}'}</span>, <span className="text-brand font-mono">{'{tipoContrato}'}</span>, <span className="text-brand font-mono">{'{fechaFirma}'}</span>, <span className="text-brand font-mono">{'{diasRestantes}'}</span>.
                        </p>
                        <textarea
                            value={localTemplate}
                            onChange={(e) => setLocalTemplate(e.target.value)}
                            className="w-full h-64 bg-slate-950/80 border border-slate-700 rounded-lg p-4 text-white focus:border-brand focus:ring-1 focus:ring-brand/50 transition-all resize-none font-sans text-base leading-relaxed"
                            placeholder="Hola Openbanker..."
                        />
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={handleSave}
                        className="px-8 py-3 rounded-xl bg-brand hover:bg-brand-light text-white font-bold shadow-lg shadow-brand/20 transition-all hover:scale-105 flex items-center gap-2"
                    >
                        <Save size={20} />
                        {saved ? '¡Guardado!' : 'Guardar Cambios'}
                    </button>
                </div>

                <div className="pt-8 border-t border-slate-700/50 mt-12">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <FileSpreadsheet className="text-emerald-400" />
                        Gestión de Datos
                    </h3>
                    <p className="text-slate-400 mb-6">
                        Si necesitas cargar un nuevo archivo Excel con datos actualizados, puedes volver al inicio.
                        <br /><span className="text-orange-400">Nota: Esto reiniciará la sesión actual.</span>
                    </p>
                    <button
                        onClick={() => {
                            if (window.confirm('¿Estás seguro de que quieres volver al inicio? Se perderán los filtros actuales.')) {
                                onResetStep();
                            }
                        }}
                        className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium border border-slate-600 transition-all hover:text-white flex items-center gap-2"
                    >
                        <FileSpreadsheet size={18} />
                        Cargar Nuevo Archivo Excel
                    </button>

                    <button
                        onClick={handleClearHistory}
                        className="px-6 py-3 rounded-xl bg-red-900/30 hover:bg-red-900/50 text-red-400 font-medium border border-red-900/50 transition-all hover:text-red-300 flex items-center gap-2"
                    >
                        <Trash2 size={18} />
                        Borrar Historial de Envíos
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfigPanel;
