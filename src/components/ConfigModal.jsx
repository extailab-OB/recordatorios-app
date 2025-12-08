import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Save, Settings, FileSpreadsheet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';

const ConfigModal = ({ isOpen, onClose, onResetStep }) => {
    const { settings, setSettings } = useApp();
    const [localCc, setLocalCc] = useState('');

    useEffect(() => {
        if (isOpen) {
            setLocalCc(settings.ccEmails || '');
        }
    }, [isOpen, settings]);

    const handleSave = () => {
        setSettings(prev => ({ ...prev, ccEmails: localCc }));
        onClose();
    };

    console.log("ConfigModal rendered, isOpen:", isOpen);

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel w-full max-w-lg p-0 overflow-hidden border border-slate-700 shadow-2xl"
            >
                <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        <Settings className="text-brand" />
                        Configuración
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 space-y-6 bg-slate-900/80">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300 block">
                            Correos en Copia (CC) por defecto
                        </label>
                        <p className="text-xs text-slate-500 mb-2">
                            Estos correos se añadirán automáticamente a todos los envíos. Sepáralos por comas.
                        </p>
                        <textarea
                            value={localCc}
                            onChange={(e) => setLocalCc(e.target.value)}
                            className="w-full h-32 bg-slate-950/50 border border-slate-700 rounded-lg p-4 text-white focus:border-brand focus:ring-1 focus:ring-brand/50 transition-all resize-none font-mono text-sm"
                            placeholder="ejemplo@banco.com, otro@banco.com"
                        />
                    </div>

                    <div className="pt-4 border-t border-slate-700/50">
                        <button
                            onClick={() => {
                                if (window.confirm('¿Estás seguro de que quieres volver al inicio? Se perderán los filtros actuales.')) {
                                    onResetStep();
                                    onClose();
                                }
                            }}
                            className="text-sm text-slate-400 hover:text-white flex items-center gap-2 transition-colors"
                        >
                            <FileSpreadsheet size={16} />
                            Cargar otro archivo Excel
                        </button>
                    </div>
                </div>

                <div className="p-6 border-t border-slate-700 bg-slate-900/50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg text-slate-300 hover:bg-white/5 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 rounded-lg bg-brand hover:bg-brand-light text-white font-medium shadow-lg shadow-brand/20 transition-all flex items-center gap-2"
                    >
                        <Save size={18} />
                        Guardar Cambios
                    </button>
                </div>
            </motion.div>
        </div>,
        document.body
    );
};

export default ConfigModal;
