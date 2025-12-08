import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import { X, Send, ChevronLeft, ChevronRight, AlertOctagon, AlertTriangle, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { parseExcelDate, getDaysRemaining, getStatusCategory, STATUS_CONFIG, formatDate } from '../utils/dateUtils';

const EmailManager = ({ isOpen, onClose, inline = false }) => {
    const { emailTemplate, data, mapping } = useApp();
    const [activeTab, setActiveTab] = useState('critical');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [customEmails, setCustomEmails] = useState({});
    const [customToEmails, setCustomToEmails] = useState({});
    const [customCcEmails, setCustomCcEmails] = useState({});
    const [sending, setSending] = useState(false);
    const [sendProgress, setSendProgress] = useState({ current: 0, total: 0 });

    // Default CC
    const DEFAULT_CC = "valguzman@openbank.mx";
    const [ccEmail, setCcEmail] = useState(DEFAULT_CC);
    const [toEmail, setToEmail] = useState('');

    // Notification State
    const [notification, setNotification] = useState(null);

    const showNotification = (type, message) => {
        setNotification({ type, message });
        // Auto-hide after 5 seconds
        setTimeout(() => setNotification(null), 5000);
    };

    // Debug logging
    useEffect(() => {
        if (!STATUS_CONFIG) console.error("STATUS_CONFIG is undefined in EmailManager");
    }, []);

    // Process data
    const categorizedData = useMemo(() => {
        if (!data || !mapping.email || !mapping.expiration) return { expired: [], critical: [], urgent: [], warning: [], safe: [], indefinite: [], no_date: [] };

        const processed = data.map((row, index) => {
            const dateValue = row[mapping.expiration];
            const date = parseExcelDate(dateValue);
            const days = date ? getDaysRemaining(date) : 0;
            const status = getStatusCategory(days, date === 'INDEFINIDO' ? 'INDEFINIDO' : (date ? 'valid' : null));

            const excelDays = mapping.diasRestantes && row[mapping.diasRestantes]
                ? row[mapping.diasRestantes]
                : days;

            return {
                id: index,
                ...row,
                parsedDate: date,
                daysRemaining: days,
                excelDays: excelDays,
                status: status,
                owner: row[mapping.email],
                razonSocial: row[mapping.razonSocial] || 'N/A',
                tipoContrato: row[mapping.tipoContrato] || 'N/A',
                fechaFirma: row[mapping.fechaFirma] ? formatDate(parseExcelDate(row[mapping.fechaFirma])) : 'N/A'
            };
        }).filter(item => true); // Keep all items now

        return {
            expired: processed.filter(d => d.status === 'expired'),
            critical: processed.filter(d => d.status === 'critical'),
            urgent: processed.filter(d => d.status === 'urgent'),
            warning: processed.filter(d => d.status === 'warning'),
            safe: processed.filter(d => d.status === 'safe'),
            indefinite: processed.filter(d => d.status === 'indefinite'),
            no_date: processed.filter(d => d.status === 'no_date')
        };
    }, [data, mapping]);

    const currentList = categorizedData[activeTab] || [];
    const selectedDoc = currentList.length > 0 ? currentList[currentIndex] : null;

    // Reset index when tab changes
    useEffect(() => {
        setCurrentIndex(0);
    }, [activeTab]);

    // Update To/CC when selected doc changes
    useEffect(() => {
        if (selectedDoc) {
            // Load custom values if they exist, otherwise use defaults
            const savedTo = customToEmails[selectedDoc.id];
            const savedCc = customCcEmails[selectedDoc.id];

            setToEmail(savedTo !== undefined ? savedTo : (selectedDoc.owner || ''));
            setCcEmail(savedCc !== undefined ? savedCc : DEFAULT_CC);
        }
    }, [selectedDoc, customToEmails, customCcEmails]);

    const getEmailBody = (doc) => {
        if (!doc) return '';
        if (customEmails[doc.id]) return customEmails[doc.id];

        let text = emailTemplate;
        text = text.replace(/{razonSocial}/g, doc.razonSocial);
        text = text.replace(/{tipoContrato}/g, doc.tipoContrato);
        text = text.replace(/{fechaFirma}/g, doc.fechaFirma);
        text = text.replace(/{diasRestantes}/g, doc.excelDays);
        return text;
    };

    const getSubject = (doc) => {
        return `Vencimiento del contrato de ${doc.razonSocial}`;
    };

    // Confirmation State
    const [confirmation, setConfirmation] = useState(null);

    const sendEmailToBackend = async (doc) => {
        try {
            // Use edited email if sending the current doc, otherwise use original owner
            const recipient = (doc === selectedDoc) ? toEmail : (customToEmails[doc.id] || doc.owner);

            // Use custom CC if exists for this document, otherwise use default
            const ccToUse = customCcEmails[doc.id] !== undefined ? customCcEmails[doc.id] : DEFAULT_CC;

            if (!recipient || !recipient.trim()) {
                console.warn(`No recipient for document ${doc.razonSocial}`);
                return false;
            }

            const response = await fetch('http://localhost:5000/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: recipient,
                    cc: ccToUse,
                    subject: getSubject(doc),
                    body: getEmailBody(doc),
                    razonSocial: doc.razonSocial,
                    tipoContrato: doc.tipoContrato
                })
            });

            if (!response.ok) throw new Error('Failed to send');
            return true;
        } catch (error) {
            console.error("Error sending email:", error);
            return false;
        }
    };

    const handleSendSingle = async () => {
        if (!selectedDoc) return;
        setSending(true);
        const success = await sendEmailToBackend(selectedDoc);
        setSending(false);

        if (success) {
            showNotification('success', '✅ Correo enviado exitosamente.');
        } else {
            showNotification('error', '❌ Error al enviar el correo. Revisa la conexión con el servidor.');
        }
    };

    const handleSendBlockRequest = () => {
        console.log("handleSendBlockRequest called");
        const count = currentList.length;
        console.log("Count:", count);
        if (count === 0) return;

        const config = STATUS_CONFIG[activeTab];
        console.log("Config:", config);
        const label = config ? config.label : activeTab;

        setConfirmation({
            isOpen: true,
            count,
            label,
            onConfirm: performBatchSend
        });
        console.log("Confirmation state set");
    };

    const performBatchSend = async () => {
        setConfirmation(null);
        const count = currentList.length;
        setSending(true);
        setSendProgress({ current: 0, total: count });

        let successCount = 0;
        for (const doc of currentList) {
            const success = await sendEmailToBackend(doc);
            if (success) successCount++;
            setSendProgress(prev => ({ ...prev, current: prev.current + 1 }));
        }

        setSending(false);
        const message = `Proceso finalizado. Enviados: ${successCount} | Fallidos: ${count - successCount}`;
        showNotification(successCount === count ? 'success' : 'warning', message);
    };

    const handlePrev = () => {
        setCurrentIndex(prev => (prev > 0 ? prev - 1 : currentList.length - 1));
    };

    const handleNext = () => {
        setCurrentIndex(prev => (prev < currentList.length - 1 ? prev + 1 : 0));
    };

    const TabButton = ({ id, icon, label, count }) => {
        const config = STATUS_CONFIG[id];
        if (!config) return null; // Safety check

        const isActive = activeTab === id;
        const colorClass = config.color.replace('text-', 'bg-');

        return (
            <button
                onClick={() => setActiveTab(id)}
                className={`
          flex items-center gap-2 px-6 py-4 border-b-4 transition-all min-w-[140px] justify-center
          ${isActive
                        ? `${colorClass} border-${colorClass.split('-')[1]}-700 text-white shadow-lg`
                        : 'bg-slate-800 border-transparent hover:bg-slate-700 text-slate-400'}
        `}
            >
                <div className={`${isActive ? 'text-white' : config.color}`}>
                    {React.cloneElement(icon, { size: 20 })}
                </div>
                <span className="font-medium text-base">
                    {label}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${isActive ? 'bg-white/30 text-white' : 'bg-slate-900 text-slate-300'} ml-2`}>
                    {count}
                </span>
            </button>
        );
    };

    // Optimization: Don't build content if not needed
    if (!isOpen && !inline) return null;

    const content = (
        <div className={`glass-panel flex flex-col overflow-hidden border-slate-700 relative ${inline ? 'w-full h-[800px]' : 'w-full max-w-7xl h-[95vh] shadow-2xl'}`}>
            {/* Notification Toast */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={`absolute top-4 left-1/2 transform -translate-x-1/2 z-50 px-6 py-4 rounded-lg shadow-2xl border flex items-center gap-3 ${notification.type === 'success' ? 'bg-emerald-600/90 border-emerald-500 text-white' :
                            notification.type === 'warning' ? 'bg-orange-600/90 border-orange-500 text-white' :
                                'bg-red-600/90 border-red-500 text-white'
                            }`}
                    >
                        {notification.type === 'success' && <CheckCircle size={24} />}
                        {notification.type === 'warning' && <AlertTriangle size={24} />}
                        {notification.type === 'error' && <XCircle size={24} />}
                        <span className="font-medium text-lg">{notification.message}</span>
                        <button onClick={() => setNotification(null)} className="ml-4 hover:bg-white/20 p-1 rounded-full">
                            <X size={18} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-slate-900/95">
                <h2 className="text-2xl font-bold flex items-center gap-3 text-highlight">
                    <Send className="text-brand" />
                    Gestor de Envíos
                </h2>
                {!inline && (
                    <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                        <X className="text-slate-400 hover:text-white" />
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="flex overflow-x-auto border-b border-slate-700 bg-slate-900/50">
                <TabButton id="expired" icon={<XCircle />} label="Vencidos" count={categorizedData.expired.length} />
                <TabButton id="critical" icon={<AlertOctagon />} label="Críticos" count={categorizedData.critical.length} />
                <TabButton id="urgent" icon={<AlertTriangle />} label="Urgentes" count={categorizedData.urgent.length} />
                <TabButton id="warning" icon={<Clock />} label="Atención" count={categorizedData.warning.length} />
                <TabButton id="safe" icon={<CheckCircle />} label="Seguros" count={categorizedData.safe.length} />
                <TabButton id="indefinite" icon={<Clock />} label="Indefinidos" count={categorizedData.indefinite.length} />
                <TabButton id="no_date" icon={<AlertTriangle />} label="Sin Fecha" count={categorizedData.no_date.length} />
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col bg-slate-900/30 p-6 overflow-y-auto">
                {selectedDoc ? (
                    <>
                        {/* Navigation & Info Bar */}
                        <div className="flex items-center gap-4 mb-4 bg-slate-800/40 p-6 rounded-lg border border-slate-700/50">
                            <button onClick={handlePrev} className="p-3 hover:bg-white/10 rounded-full transition-colors text-highlight shrink-0">
                                <ChevronLeft size={32} />
                            </button>

                            <div className="flex-1 flex flex-col gap-3">
                                <div className="flex justify-between items-center border-b border-slate-700/50 pb-2">
                                    <div className="font-bold text-2xl text-white truncate">{selectedDoc.razonSocial}</div>
                                    <div className="text-base text-slate-400 bg-slate-900/50 px-3 py-1 rounded-full">
                                        <span className="text-white font-bold">{currentIndex + 1}</span> / {currentList.length}
                                    </div>
                                </div>

                                <div className="grid grid-cols-[80px_1fr] gap-x-4 gap-y-2 text-base">
                                    <div className="text-slate-300 text-right font-medium self-center">Para:</div>
                                    <input
                                        type="text"
                                        value={toEmail}
                                        onChange={(e) => {
                                            const newValue = e.target.value;
                                            setToEmail(newValue);
                                            setCustomToEmails(prev => ({ ...prev, [selectedDoc.id]: newValue }));
                                        }}
                                        className="bg-slate-800/60 px-3 py-2 rounded border border-slate-600 focus:border-brand-end !text-white caret-white font-mono w-full focus:outline-none transition-colors"
                                    />

                                    <div className="text-slate-300 text-right font-medium self-center">CC:</div>
                                    <input
                                        type="text"
                                        value={ccEmail}
                                        onChange={(e) => {
                                            const newValue = e.target.value;
                                            setCcEmail(newValue);
                                            setCustomCcEmails(prev => ({ ...prev, [selectedDoc.id]: newValue }));
                                        }}
                                        className="bg-slate-800/60 px-3 py-2 rounded border border-slate-600 focus:border-brand-end !text-white caret-white font-mono w-full focus:outline-none transition-colors"
                                    />

                                    <div className="text-slate-400 text-right font-medium">Asunto:</div>
                                    <div className="text-white font-medium select-all">{getSubject(selectedDoc)}</div>
                                </div>
                            </div>

                            <button onClick={handleNext} className="p-3 hover:bg-white/10 rounded-full transition-colors text-highlight shrink-0">
                                <ChevronRight size={32} />
                            </button>
                        </div>

                        {/* Editor */}
                        <div className="flex-1 flex flex-col min-h-0 mb-4 px-1">
                            <textarea
                                className="flex-1 glass-input resize-none font-sans text-xl leading-relaxed p-6 bg-slate-950/80 border-slate-600 focus:border-brand focus:ring-1 focus:ring-brand/50 min-h-[400px] shadow-inner text-slate-100 placeholder:text-slate-600 w-full"
                                value={getEmailBody(selectedDoc)}
                                onChange={(e) => setCustomEmails(prev => ({ ...prev, [selectedDoc.id]: e.target.value }))}
                                placeholder="Escribe aquí el contenido del correo..."
                            />
                        </div>

                        {/* Footer Actions */}
                        <div className="mt-6 flex justify-end items-center pt-4 border-t border-slate-700/50">
                            <div className="flex gap-4">
                                <button
                                    onClick={handleSendSingle}
                                    disabled={sending}
                                    className="glass-button px-6 py-3 flex items-center gap-2 bg-emerald-600/20 hover:bg-emerald-600/40 border-emerald-500/50 text-emerald-100 disabled:opacity-50"
                                >
                                    {sending ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                                    Enviar Este Correo
                                </button>

                                <button
                                    onClick={handleSendBlockRequest}
                                    disabled={sending}
                                    className="glass-button px-6 py-3 bg-brand/20 hover:bg-brand/40 border-brand/50 text-highlight disabled:opacity-50 flex items-center gap-2"
                                >
                                    {sending ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                                    {sending ? `Enviando ${sendProgress.current}/${sendProgress.total}` : `Enviar Todos (${currentList.length})`}
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                        <CheckCircle size={64} className="mb-6 opacity-20" />
                        <p className="text-xl">¡Todo listo! No hay correos pendientes en esta categoría.</p>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <>
            {/* Confirmation Modal - Portaled to body to ensure top z-index */}
            {confirmation && createPortal(
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/95 backdrop-blur-xl p-4">
                    <motion.div
                        key="confirmation-modal"
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-gradient-to-b from-red-900 to-slate-900 border-2 border-red-500 p-10 rounded-2xl shadow-[0_0_100px_rgba(220,38,38,0.5)] max-w-lg w-full relative overflow-hidden"
                    >
                        {/* Decorative background element */}
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 via-orange-500 to-red-500 animate-gradient-x" />

                        <div className="flex flex-col items-center text-center gap-6 relative z-10">
                            <div className="p-6 bg-red-500 rounded-full text-white shadow-lg shadow-red-500/50 animate-bounce-slow">
                                <AlertTriangle size={64} strokeWidth={3} />
                            </div>

                            <h3 className="text-4xl font-black text-white drop-shadow-md">¿Estás seguro?</h3>

                            <div className="bg-black/40 p-6 rounded-xl border border-red-500/30 w-full">
                                <p className="text-white text-xl leading-relaxed">
                                    Se enviarán <strong className="text-red-400 text-3xl mx-1">{confirmation.count}</strong> correos
                                    <br />del grupo <strong className="text-red-400 uppercase tracking-wide">{confirmation.label}</strong>.
                                </p>
                            </div>

                            <p className="text-red-200/80 text-base font-medium">
                                Esta acción no se puede deshacer.
                            </p>

                            <div className="flex gap-4 mt-2 w-full">
                                <button
                                    onClick={() => setConfirmation(null)}
                                    className="flex-1 px-6 py-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-lg transition-all hover:scale-105 border border-slate-600"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={confirmation.onConfirm}
                                    className="flex-1 px-6 py-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-lg font-black transition-all hover:scale-105 shadow-lg shadow-red-600/40 flex items-center justify-center gap-2"
                                >
                                    <Send size={24} />
                                    Confirmar
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>,
                document.body
            )}

            {inline ? content : (
                <AnimatePresence>
                    {isOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="w-full max-w-7xl"
                            >
                                {content}
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            )}
        </>
    );
};

export default EmailManager;
