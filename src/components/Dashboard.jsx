import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { parseExcelDate, getDaysRemaining, formatDate, getStatusCategory, STATUS_CONFIG } from '../utils/dateUtils';
import { Users, FileText, AlertTriangle, Calendar as CalendarIcon, Mail, CheckCircle, Clock, AlertOctagon, XCircle, Table as TableIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import EmailManager from './EmailManager';
import EmailStats from './EmailStats';
import ConfigPanel from './ConfigPanel';
import { BarChart3, Settings } from 'lucide-react';

const Dashboard = ({ onOpenEmail, onResetStep }) => {
    const { data, mapping } = useApp();
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [viewMode, setViewMode] = useState('active'); // 'active' | 'expired' | 'stats'
    const [activePage, setActivePage] = useState(1);
    const [expiredPage, setExpiredPage] = useState(1);
    const ITEMS_PER_PAGE = 20;

    const processedData = useMemo(() => {
        if (!data || !mapping.email || !mapping.expiration) return [];

        return data.map((row, index) => {
            const dateValue = row[mapping.expiration];
            const date = parseExcelDate(dateValue);
            const days = date ? getDaysRemaining(date) : 0;
            const status = getStatusCategory(days, date === 'INDEFINIDO' ? 'INDEFINIDO' : (date ? 'valid' : null));

            return {
                id: index,
                ...row,
                parsedDate: date,
                daysRemaining: days,
                status: status,
                owner: row[mapping.email],
                razonSocial: row[mapping.razonSocial] || 'N/A',
                tipoContrato: row[mapping.tipoContrato] || 'N/A',
                fechaFirma: row[mapping.fechaFirma] ? formatDate(parseExcelDate(row[mapping.fechaFirma])) : 'N/A'
            };
        }).sort((a, b) => a.daysRemaining - b.daysRemaining);
    }, [data, mapping]);

    const stats = useMemo(() => {
        const total = processedData.length;
        const owners = new Set(processedData.map(d => d.owner)).size;
        const expired = processedData.filter(d => d.status === 'expired').length;
        const critical = processedData.filter(d => d.status === 'critical').length;
        const urgent = processedData.filter(d => d.status === 'urgent').length;
        const warning = processedData.filter(d => d.status === 'warning').length;
        const safe = processedData.filter(d => d.status === 'safe').length;
        const indefinite = processedData.filter(d => d.status === 'indefinite').length;
        const no_date = processedData.filter(d => d.status === 'no_date').length;
        return { total, owners, expired, critical, urgent, warning, safe, indefinite, no_date };
    }, [processedData]);

    const activeData = useMemo(() => processedData.filter(d => d.daysRemaining >= 0 && d.status !== 'indefinite' && d.status !== 'no_date'), [processedData]);
    const expiredData = useMemo(() => processedData.filter(d => d.daysRemaining < 0).sort((a, b) => a.daysRemaining - b.daysRemaining), [processedData]);

    // Upcoming: 0 to 60 days
    const upcomingData = useMemo(() => activeData.filter(d => d.daysRemaining <= 60), [activeData]);

    const paginatedUpcoming = useMemo(() => {
        const start = (activePage - 1) * ITEMS_PER_PAGE;
        return upcomingData.slice(start, start + ITEMS_PER_PAGE);
    }, [upcomingData, activePage]);

    const paginatedExpired = useMemo(() => {
        const start = (expiredPage - 1) * ITEMS_PER_PAGE;
        return expiredData.slice(start, start + ITEMS_PER_PAGE);
    }, [expiredData, expiredPage]);

    const calendarDays = useMemo(() => {
        const start = startOfMonth(currentMonth);
        const end = endOfMonth(currentMonth);
        const daysInMonth = eachDayOfInterval({ start, end });

        // Filter only days that have ACTIVE events
        return daysInMonth.filter(day =>
            activeData.some(d => d.parsedDate && d.parsedDate !== 'INDEFINIDO' && isSameDay(d.parsedDate, day))
        );
    }, [currentMonth, activeData]);

    const getEventsForDay = (day) => {
        return activeData.filter(d => d.parsedDate && d.parsedDate !== 'INDEFINIDO' && isSameDay(d.parsedDate, day));
    };

    if (processedData.length === 0) return null;

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                <StatCard
                    icon={<XCircle />}
                    label="Vencidos"
                    value={stats.expired}
                    config={STATUS_CONFIG.expired}
                    onClick={() => setViewMode('expired')}
                    active={viewMode === 'expired'}
                />
                <StatCard
                    icon={<AlertOctagon />}
                    label="Críticos"
                    value={stats.critical}
                    config={STATUS_CONFIG.critical}
                    onClick={() => setViewMode('active')}
                    active={viewMode === 'active'}
                />
                <StatCard
                    icon={<AlertTriangle />}
                    label="Urgentes"
                    value={stats.urgent}
                    config={STATUS_CONFIG.urgent}
                    onClick={() => setViewMode('active')}
                    active={viewMode === 'active'}
                />
                <StatCard
                    icon={<Clock />}
                    label="Atención"
                    value={stats.warning}
                    config={STATUS_CONFIG.warning}
                    onClick={() => setViewMode('active')}
                    active={viewMode === 'active'}
                />
                <StatCard
                    icon={<CheckCircle />}
                    label="Seguros"
                    value={stats.safe}
                    config={STATUS_CONFIG.safe}
                    onClick={() => setViewMode('active')}
                    active={viewMode === 'active'}
                />
                <StatCard
                    icon={<Clock />}
                    label="Indefinido"
                    value={stats.indefinite}
                    config={STATUS_CONFIG.indefinite}
                    onClick={() => setViewMode('active')}
                    active={viewMode === 'active'}
                />
                <StatCard
                    icon={<AlertTriangle />}
                    label="Sin Fecha"
                    value={stats.no_date}
                    config={STATUS_CONFIG.no_date}
                    onClick={() => setViewMode('active')}
                    active={viewMode === 'active'}
                />
                <div
                    onClick={() => setViewMode('stats')}
                    className={`glass-panel p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:scale-105 border-2 ${viewMode === 'stats'
                        ? 'bg-brand/20 border-brand shadow-[0_0_20px_rgba(140,0,60,0.3)]'
                        : 'border-transparent hover:border-slate-600'
                        }`}
                >
                    <div className={`p-2 rounded-full ${viewMode === 'stats' ? 'bg-brand text-white' : 'bg-slate-800 text-slate-400'}`}>
                        <BarChart3 size={24} />
                    </div>
                    <div className="text-center">
                        <div className={`text-2xl font-bold ${viewMode === 'stats' ? 'text-white' : 'text-slate-300'}`}>
                            Reportes
                        </div>
                        <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Estadísticas</div>
                    </div>
                </div>

                <div
                    onClick={() => setViewMode('config')}
                    className={`glass-panel p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:scale-105 border-2 ${viewMode === 'config'
                        ? 'bg-brand/20 border-brand shadow-[0_0_20px_rgba(140,0,60,0.3)]'
                        : 'border-transparent hover:border-slate-600'
                        }`}
                >
                    <div className={`p-2 rounded-full ${viewMode === 'config' ? 'bg-brand text-white' : 'bg-slate-800 text-slate-400'}`}>
                        <Settings size={24} />
                    </div>
                    <div className="text-center">
                        <div className={`text-2xl font-bold ${viewMode === 'config' ? 'text-white' : 'text-slate-300'}`}>
                            Ajustes
                        </div>
                        <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Configuración</div>
                    </div>
                </div>
            </div>

            {/* View Toggle */}
            <div className="flex gap-4 border-b border-slate-700">
                <button
                    onClick={() => setViewMode('active')}
                    className={`pb-2 px-4 font-medium transition-colors ${viewMode === 'active' ? 'text-brand border-b-2 border-brand' : 'text-slate-400 hover:text-white'}`}
                >
                    Contratos Vigentes
                </button>
                <button
                    onClick={() => setViewMode('expired')}
                    className={`pb-2 px-4 font-medium transition-colors ${viewMode === 'expired' ? 'text-brand border-b-2 border-brand' : 'text-slate-400 hover:text-white'}`}
                >
                    Contratos Vencidos
                </button>
                <button
                    onClick={() => setViewMode('email')}
                    className={`pb-2 px-4 font-medium transition-colors ${viewMode === 'email' ? 'text-brand border-b-2 border-brand' : 'text-slate-400 hover:text-white'}`}
                >
                    Gestor de Envíos
                </button>
                <button
                    onClick={() => setViewMode('stats')}
                    className={`pb-2 px-4 font-medium transition-colors ${viewMode === 'stats' ? 'text-brand border-b-2 border-brand' : 'text-slate-400 hover:text-white'}`}
                >
                    Estadísticas
                </button>
                <button
                    onClick={() => setViewMode('config')}
                    className={`pb-2 px-4 font-medium transition-colors ${viewMode === 'config' ? 'text-brand border-b-2 border-brand' : 'text-slate-400 hover:text-white'}`}
                >
                    Configuración
                </button>
            </div>

            {viewMode === 'active' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Calendar View */}
                    <div className="lg:col-span-2 glass-panel p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-semibold flex items-center gap-2 text-highlight">
                                <CalendarIcon size={20} /> Calendario de Vencimientos
                            </h3>
                            <div className="flex gap-2">
                                <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="glass-button px-3 hover:bg-brand/40">&lt;</button>
                                <span className="px-4 py-1 font-medium capitalize min-w-[140px] text-center text-highlight">
                                    {format(currentMonth, 'MMMM yyyy', { locale: es })}
                                </span>
                                <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="glass-button px-3 hover:bg-brand/40">&gt;</button>
                            </div>
                        </div>

                        {calendarDays.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                {calendarDays.map((day) => {
                                    const events = getEventsForDay(day);
                                    const isToday = isSameDay(day, new Date());

                                    return (
                                        <div
                                            key={day.toString()}
                                            className={`
                        p-3 rounded-lg border transition-all hover:scale-105
                        ${isToday ? 'border-brand bg-brand/10' : 'border-slate-700/50 bg-slate-800/50'}
                      `}
                                        >
                                            <div className={`text-sm mb-2 font-semibold ${isToday ? 'text-brand' : 'text-slate-400'}`}>
                                                {format(day, 'EEEE d', { locale: es })}
                                            </div>
                                            <div className="space-y-2">
                                                {events.map((ev, i) => {
                                                    const config = STATUS_CONFIG[ev.status];
                                                    return (
                                                        <div
                                                            key={i}
                                                            className={`text-[11px] p-1.5 rounded border ${config.bg} ${config.color} ${config.border} truncate`}
                                                            title={`${ev.razonSocial} - ${ev.tipoContrato}`}
                                                        >
                                                            {ev.razonSocial}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                                <CalendarIcon size={48} className="mb-4 opacity-20" />
                                <p>No hay vencimientos vigentes en este mes</p>
                            </div>
                        )}
                    </div>

                    {/* Upcoming Table (Short) */}
                    <div className="glass-panel p-6 flex flex-col h-[600px]">
                        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-highlight">
                            <AlertTriangle size={20} className="text-brand" />
                            Próximos Vencimientos (60 días)
                        </h3>
                        <div className="flex-1 overflow-y-auto custom-scrollbar">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-slate-400 uppercase bg-slate-800/50 sticky top-0">
                                    <tr>
                                        <th className="px-3 py-2">Razón Social</th>
                                        <th className="px-3 py-2">Días</th>
                                        <th className="px-3 py-2">Fecha</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-700">
                                    {paginatedUpcoming.map((item, idx) => {
                                        const config = STATUS_CONFIG[item.status];
                                        return (
                                            <tr key={idx} className="hover:bg-slate-800/30">
                                                <td className="px-3 py-2 font-medium text-highlight truncate max-w-[120px]" title={item.razonSocial}>
                                                    {item.razonSocial}
                                                    <div className="text-xs text-slate-500 truncate">{item.tipoContrato}</div>
                                                </td>
                                                <td className="px-3 py-2">
                                                    <span className={`text-xs px-2 py-0.5 rounded-full border ${config.border} ${config.color} bg-black/20`}>
                                                        {item.daysRemaining}d
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2 text-slate-400 whitespace-nowrap">
                                                    {formatDate(item.parsedDate)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {paginatedUpcoming.length === 0 && (
                                        <tr>
                                            <td colSpan="3" className="px-3 py-8 text-center text-slate-500">
                                                No hay vencimientos próximos.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <Pagination
                            currentPage={activePage}
                            totalItems={upcomingData.length}
                            itemsPerPage={ITEMS_PER_PAGE}
                            onPageChange={setActivePage}
                        />


                    </div>
                </div>
            )}

            {viewMode === 'expired' && (
                <div className="glass-panel p-6">
                    <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-highlight">
                        <XCircle size={20} className="text-red-500" />
                        Reporte de Contratos Vencidos
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-800/50">
                                <tr>
                                    <th className="px-4 py-3">Razón Social</th>
                                    <th className="px-4 py-3">Tipo Contrato</th>
                                    <th className="px-4 py-3">Owner</th>
                                    <th className="px-4 py-3">Fecha Vencimiento</th>
                                    <th className="px-4 py-3">Días Vencido</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700">
                                {paginatedExpired.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-slate-800/30">
                                        <td className="px-4 py-3 font-medium text-white">{item.razonSocial}</td>
                                        <td className="px-4 py-3 text-slate-300">{item.tipoContrato}</td>
                                        <td className="px-4 py-3 text-slate-400">{item.owner}</td>
                                        <td className="px-4 py-3 text-red-400">{formatDate(item.parsedDate)}</td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs px-2 py-1 rounded bg-red-500/20 text-red-400 border border-red-500/30">
                                                {Math.abs(item.daysRemaining)} días
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {paginatedExpired.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                                            No hay contratos vencidos.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pagination
                        currentPage={expiredPage}
                        totalItems={expiredData.length}
                        itemsPerPage={ITEMS_PER_PAGE}
                        onPageChange={setExpiredPage}
                    />
                </div>
            )}

            {viewMode === 'stats' && (
                <EmailStats />
            )}

            {viewMode === 'email' && (
                <div className="animate-fade-in">
                    <EmailManager inline={true} />
                </div>
            )}

            {viewMode === 'config' && (
                <ConfigPanel onResetStep={onResetStep} />
            )}
        </div>
    );
};

const Pagination = ({ currentPage, totalItems, itemsPerPage, onPageChange }) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages <= 1) return null;

    return (
        <div className="flex justify-center items-center gap-4 mt-4 text-sm text-slate-400">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
            >
                <ChevronLeft size={20} />
            </button>
            <span>Página <span className="text-white font-medium">{currentPage}</span> de <span className="text-white font-medium">{totalPages}</span></span>
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
            >
                <ChevronRight size={20} />
            </button>
        </div>
    );
};

const StatCard = ({ icon, label, value, config, onClick, active }) => {
    return (
        <div
            onClick={onClick}
            className={`
        glass-panel p-6 flex items-center gap-4 border cursor-pointer transition-all
        ${active ? `ring-2 ring-brand ring-offset-2 ring-offset-slate-900 ${config.bg}` : 'hover:bg-slate-800/50'}
        ${config.border}
      `}
        >
            <div className={`p-3 rounded-full bg-black/20 ${config.color}`}>
                {React.cloneElement(icon, { size: 24 })}
            </div>
            <div>
                <div className="text-2xl font-bold text-highlight">{value}</div>
                <div className="text-sm text-slate-400">{label}</div>
            </div>
        </div>
    );
};

export default Dashboard;
