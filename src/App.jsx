import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import FileUpload from './components/FileUpload';
import ColumnMapper from './components/ColumnMapper';
import Dashboard from './components/Dashboard';
import EmailManager from './components/EmailManager';
import UserManual from './components/UserManual';
import { LayoutDashboard, BookOpen } from 'lucide-react';

const MainContent = () => {
  const { data, mapping } = useApp();
  const [step, setStep] = useState(1);
  const [showEmailManager, setShowEmailManager] = useState(false);
  const [showManual, setShowManual] = useState(false);

  useEffect(() => {
    const handleMappingConfirmed = () => setStep(2);
    window.addEventListener('mapping-confirmed', handleMappingConfirmed);
    return () => window.removeEventListener('mapping-confirmed', handleMappingConfirmed);
  }, []);

  // Auto-advance if data is loaded and mapping is done (e.g. from local storage)
  useEffect(() => {
    if (data.length > 0 && mapping.email && mapping.expiration && mapping.razonSocial) {
      setStep(2);
    }
  }, [data, mapping]);

  return (
    <div className="min-h-screen p-6 md:p-12 max-w-7xl mx-auto">
      <header className="mb-16 flex justify-between items-center animate-fade-in">
        <div className="space-y-3">
          <h1 className="text-5xl md:text-6xl font-black gradient-text animate-slide-in-left">
            Sistema de Recordatorios
          </h1>
          <p className="text-xl text-accent-start/80 animate-slide-in-left stagger-1 font-medium">
            Gestiona vencimientos y envía notificaciones v1.0
          </p>
        </div>

        <button
          onClick={() => setShowManual(true)}
          className="glass-button px-6 py-3 flex items-center gap-2 text-slate-300 hover:text-white hover:border-brand/50 transition-all hover:scale-105"
        >
          <BookOpen size={20} className="text-brand" />
          Manual de Usuario
        </button>
      </header>

      <main>
        {step === 1 && (
          <div className="space-y-8 max-w-4xl mx-auto">
            <FileUpload />
            <ColumnMapper />
          </div>
        )}

        {step === 2 && (
          <Dashboard
            onOpenEmail={() => setShowEmailManager(true)}
            onResetStep={() => setStep(1)}
          />
        )}
      </main>

      <EmailManager
        isOpen={showEmailManager}
        onClose={() => setShowEmailManager(false)}
      />

      <UserManual
        isOpen={showManual}
        onClose={() => setShowManual(false)}
      />
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

export default App;
