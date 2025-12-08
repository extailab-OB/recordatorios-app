import React from 'react';
import { X, FileSpreadsheet, CheckCircle, Send, Settings, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UserManual = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    const steps = [
        {
            title: "1. Cargar Archivo Excel",
            icon: <FileSpreadsheet className="text-brand" size={24} />,
            content: (
                <ul className="list-disc pl-5 space-y-2 text-slate-300">
                    <li>Prepara tu archivo Excel con las columnas necesarias (Proveedor, Razón Social, Owner, Fecha de terminación, etc.).</li>
                    <li>Arrastra el archivo al área de carga o haz clic para seleccionarlo.</li>
                    <li>El sistema detectará automáticamente las columnas. Si falta alguna, te avisará.</li>
                </ul>
            )
        },
        {
            title: "2. Verificar Mapeo",
            icon: <CheckCircle className="text-emerald-400" size={24} />,
            content: (
                <ul className="list-disc pl-5 space-y-2 text-slate-300">
                    <li>Confirma que las columnas detectadas correspondan a los datos correctos.</li>
                    <li>Asegúrate de que la columna <strong>"Estatus"</strong> esté presente para filtrar correos en proceso de renovación.</li>
                    <li>Haz clic en "Confirmar y Continuar" una vez verificado.</li>
                </ul>
            )
        },
        {
            title: "3. Gestión de Envíos",
            icon: <Send className="text-blue-400" size={24} />,
            content: (
                <ul className="list-disc pl-5 space-y-2 text-slate-300">
                    <li>En el Dashboard, verás tarjetas con el estado de los contratos (Vencidos, Críticos, Urgentes, etc.).</li>
                    <li>Haz clic en una tarjeta para ver la lista de correos correspondientes.</li>
                    <li>Puedes editar el cuerpo del correo individualmente antes de enviar.</li>
                    <li>Usa <strong>"Enviar Todos"</strong> para procesar el bloque completo. Los correos "En Proceso" se omitirán automáticamente.</li>
                </ul>
            )
        },
        {
            title: "4. Configuración",
            icon: <Settings className="text-orange-400" size={24} />,
            content: (
                <ul className="list-disc pl-5 space-y-2 text-slate-300">
                    <li>Personaliza los correos en copia (CC) por defecto.</li>
                    <li>Edita la plantilla base del correo usando variables como <code>{'{razonSocial}'}</code>.</li>
                    <li>Usa el botón <strong>"Borrar Historial"</strong> para limpiar el registro de envíos (útil después de pruebas).</li>
                </ul>
            )
        }
    ];

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                >
                    {/* Header */}
                    <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                            <BookOpen className="text-brand" />
                            Manual de Usuario
                        </h2>
                        <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white">
                            <X size={24} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-8 overflow-y-auto custom-scrollbar space-y-8">
                        {steps.map((step, index) => (
                            <div key={index} className="bg-slate-800/30 p-6 rounded-xl border border-slate-700/50 hover:border-brand/30 transition-colors">
                                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                                    {step.icon}
                                    {step.title}
                                </h3>
                                {step.content}
                            </div>
                        ))}

                        <div className="bg-brand/10 p-6 rounded-xl border border-brand/20">
                            <h3 className="text-lg font-bold text-brand-light mb-2">Nota Importante</h3>
                            <p className="text-slate-300">
                                Recuerda mantener la ventana de consola (pantalla negra) abierta mientras utilizas la aplicación. Si la cierras, el sistema dejará de funcionar.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default UserManual;
