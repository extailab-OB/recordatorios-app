import React, { useState, useEffect, useMemo } from 'react';
import { BarChart3, TrendingUp, Mail, CheckCircle, XCircle, Calendar, Building2, FileText } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, parseISO, subDays, isAfter } from 'date-fns';
import { es } from 'date-fns/locale';

const EmailStats = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState(7); // Last 7 days by default
    const [selectedCompany, setSelectedCompany] = useState('all');
    const [selectedOwner, setSelectedOwner] = useState('all');

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const response = await fetch('http://localhost:5000/email-logs');
            const data = await response.json();
            setLogs(data);
        } catch (error) {
            console.error('Error fetching logs:', error);
        } finally {
            setLoading(false);
        }
    };

    // Get unique companies and owners for filters
    const companies = useMemo(() => [...new Set(logs.map(log => log.RazonSocial || 'N/A'))].sort(), [logs]);
    const owners = useMemo(() => [...new Set(logs.map(log => log.To || 'N/A'))].sort(), [logs]); // Using 'To' as owner based on context, or check if there's another field

    // Filter logs by date range, company, and owner
    const filteredLogs = useMemo(() => {
        let result = logs;

        // Date Filter
        if (dateRange !== 'all') {
            const cutoffDate = subDays(new Date(), dateRange);
            result = result.filter(log => {
                try {
                    const logDate = parseISO(log.Date);
                    return isAfter(logDate, cutoffDate);
                } catch {
                    return true;
                }
            });
        }

        // Company Filter
        if (selectedCompany !== 'all') {
            result = result.filter(log => (log.RazonSocial || 'N/A') === selectedCompany);
        }

        // Owner Filter
        if (selectedOwner !== 'all') {
            result = result.filter(log => (log.To || 'N/A') === selectedOwner);
        }

        return result;
    }, [logs, dateRange, selectedCompany, selectedOwner]);

    // Calculate statistics
    const stats = useMemo(() => {
        const total = filteredLogs.length;
        const successful = filteredLogs.filter(log => log.Status === 'Success').length;
        const failed = filteredLogs.filter(log => log.Status === 'Failed').length;
        const successRate = total > 0 ? ((successful / total) * 100).toFixed(1) : 0;

        // Group by company
        const byCompany = {};
        filteredLogs.forEach(log => {
            const company = log.RazonSocial || 'N/A';
            byCompany[company] = (byCompany[company] || 0) + 1;
        });

        // Group by contract type
        const byContractType = {};
        filteredLogs.forEach(log => {
            const type = log.TipoContrato || 'N/A';
            byContractType[type] = (byContractType[type] || 0) + 1;
        });

        // Group by date
        const byDate = {};
        filteredLogs.forEach(log => {
            const date = log.Date;
            byDate[date] = (byDate[date] || 0) + 1;
        });

        return {
            total,
            successful,
            failed,
            successRate,
            byCompany: Object.entries(byCompany).sort((a, b) => b[1] - a[1]).slice(0, 10),
            byContractType: Object.entries(byContractType).sort((a, b) => b[1] - a[1]),
            byDate: Object.entries(byDate).sort((a, b) => a[0].localeCompare(b[0]))
        };
    }, [filteredLogs]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-pulse text-2xl gradient-text">Cargando estadísticas...</div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col gap-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-4xl font-black gradient-text mb-2">Estadísticas de Envíos</h2>
                        <p className="text-lg text-accent-start/70">Análisis de correos enviados</p>
                    </div>

                    {/* Date Range Filter */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setDateRange(7)}
                            className={`glass-button px-4 py-2 text-sm ${dateRange === 7 ? 'bg-brand-gradient' : 'bg-slate-800/60'}`}
                        >
                            7 días
                        </button>
                        <button
                            onClick={() => setDateRange(30)}
                            className={`glass-button px-4 py-2 text-sm ${dateRange === 30 ? 'bg-brand-gradient' : 'bg-slate-800/60'}`}
                        >
                            30 días
                        </button>
                        <button
                            onClick={() => setDateRange('all')}
                            className={`glass-button px-4 py-2 text-sm ${dateRange === 'all' ? 'bg-brand-gradient' : 'bg-slate-800/60'}`}
                        >
                            Todo
                        </button>
                    </div>
                </div>

                {/* Advanced Filters */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 glass-panel p-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400">Filtrar por Razón Social</label>
                        <select
                            value={selectedCompany}
                            onChange={(e) => setSelectedCompany(e.target.value)}
                            className="w-full glass-input bg-slate-800/60"
                        >
                            <option value="all">Todas las empresas</option>
                            {companies.map(company => (
                                <option key={company} value={company}>{company}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400">Filtrar por Destinatario (Owner)</label>
                        <select
                            value={selectedOwner}
                            onChange={(e) => setSelectedOwner(e.target.value)}
                            className="w-full glass-input bg-slate-800/60"
                        >
                            <option value="all">Todos los destinatarios</option>
                            {owners.map(owner => (
                                <option key={owner} value={owner}>{owner}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={<Mail />}
                    label="Total Enviados"
                    value={stats.total}
                    color="from-blue-500 to-cyan-500"
                    delay="stagger-1"
                />
                <StatCard
                    icon={<CheckCircle />}
                    label="Exitosos"
                    value={stats.successful}
                    color="from-green-500 to-emerald-500"
                    delay="stagger-2"
                />
                <StatCard
                    icon={<XCircle />}
                    label="Fallidos"
                    value={stats.failed}
                    color="from-red-500 to-pink-500"
                    delay="stagger-3"
                />
                <StatCard
                    icon={<TrendingUp />}
                    label="Tasa de Éxito"
                    value={`${stats.successRate}%`}
                    color="from-purple-500 to-indigo-500"
                    delay="stagger-4"
                />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Companies */}
                <div className="glass-panel p-6 hover-lift">
                    <h3 className="text-xl font-bold gradient-text mb-6 flex items-center gap-2">
                        <Building2 size={24} />
                        Top 10 Empresas
                    </h3>
                    <div className="space-y-3">
                        {stats.byCompany.map(([company, count], idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-1 gap-4">
                                        <span className="text-sm font-medium text-accent-start truncate min-w-0">{company}</span>
                                        <span className="text-sm font-bold gradient-text-accent shrink-0">{count}</span>
                                    </div>
                                    <div className="h-2 bg-slate-800/50 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-brand-start to-brand-end transition-all duration-500"
                                            style={{ width: `${(count / stats.byCompany[0][1]) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                        {stats.byCompany.length === 0 && (
                            <p className="text-center text-slate-500 py-8">No hay datos disponibles</p>
                        )}
                    </div>
                </div>

                {/* Contract Types */}
                <div className="glass-panel p-6 hover-lift">
                    <h3 className="text-xl font-bold gradient-text mb-6 flex items-center gap-2">
                        <FileText size={24} />
                        Por Tipo de Contrato
                    </h3>
                    <div className="space-y-3">
                        {stats.byContractType.map(([type, count], idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-1 gap-4">
                                        <span className="text-sm font-medium text-accent-start truncate min-w-0">{type}</span>
                                        <span className="text-sm font-bold gradient-text-accent shrink-0">{count}</span>
                                    </div>
                                    <div className="h-2 bg-slate-800/50 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-accent-start to-accent-end transition-all duration-500"
                                            style={{ width: `${(count / stats.byContractType[0][1]) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                        {stats.byContractType.length === 0 && (
                            <p className="text-center text-slate-500 py-8">No hay datos disponibles</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Timeline Chart */}
            <div className="glass-panel p-6 hover-lift col-span-1 lg:col-span-2">
                <h3 className="text-xl font-bold gradient-text mb-6 flex items-center gap-2">
                    <Calendar size={24} />
                    Tendencia de Envíos
                </h3>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats.byDate.map(([date, count]) => ({ date, count }))}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                            <XAxis
                                dataKey="date"
                                stroke="#94a3b8"
                                fontSize={12}
                                tickMargin={10}
                            />
                            <YAxis
                                stroke="#94a3b8"
                                fontSize={12}
                                allowDecimals={false}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                                    borderColor: '#334155',
                                    borderRadius: '8px',
                                    color: '#f8fafc'
                                }}
                                itemStyle={{ color: '#f472b6' }}
                            />
                            <Line
                                type="monotone"
                                dataKey="count"
                                stroke="#ec4899"
                                strokeWidth={3}
                                dot={{ fill: '#ec4899', strokeWidth: 2, r: 4 }}
                                activeDot={{ r: 8, fill: '#fff' }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="glass-panel p-6 hover-lift">
                <h3 className="text-xl font-bold gradient-text mb-6 flex items-center gap-2">
                    <BarChart3 size={24} />
                    Actividad Reciente
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-800/50 sticky top-0">
                            <tr>
                                <th className="px-4 py-3 text-left">Fecha</th>
                                <th className="px-4 py-3 text-left">Hora</th>
                                <th className="px-4 py-3 text-left">Empresa</th>
                                <th className="px-4 py-3 text-left">Proveedor</th>
                                <th className="px-4 py-3 text-left">Tipo</th>
                                <th className="px-4 py-3 text-left">Para</th>
                                <th className="px-4 py-3 text-left">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {filteredLogs.slice(-20).reverse().map((log, idx) => (
                                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                                    <td className="px-4 py-3 text-slate-300">{log.Date}</td>
                                    <td className="px-4 py-3 text-slate-300">{log.Time}</td>
                                    <td className="px-4 py-3 text-white font-medium">{log.RazonSocial}</td>
                                    <td className="px-4 py-3 text-slate-300">{log.Proveedor || '-'}</td>
                                    <td className="px-4 py-3 text-slate-400">{log.TipoContrato}</td>
                                    <td className="px-4 py-3 text-slate-400 font-mono text-xs">{log.To}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${log.Status === 'Success'
                                            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                                            }`}>
                                            {log.Status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredLogs.length === 0 && (
                        <p className="text-center text-slate-500 py-8">No hay actividad reciente</p>
                    )}
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, color, delay }) => {
    return (
        <div className={`glass-panel p-6 hover-lift animate-scale-in ${delay}`}>
            <div className="flex items-center gap-4">
                <div className={`p-4 rounded-full bg-gradient-to-br ${color} bg-opacity-20`}>
                    {React.cloneElement(icon, { size: 28, className: 'text-white' })}
                </div>
                <div>
                    <div className="text-3xl font-black gradient-text-accent">{value}</div>
                    <div className="text-sm text-slate-400 font-medium">{label}</div>
                </div>
            </div>
        </div>
    );
};

export default EmailStats;
