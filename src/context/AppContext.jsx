import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [mapping, setMapping] = useState({
    email: '', // Owner
    razonSocial: '',
    proveedor: '', // New field
    tipoContrato: '',
    fechaFirma: '',
    expiration: '', // Fecha terminación
    diasRestantes: '', // Dias de vigencia (opcional, calculado si no existe)
    estatus: '' // New field for filtering
  });
  const [emailTemplate, setEmailTemplate] = useState(
    "Hola Openbanker,\n\nTe recordamos que el contrato de {tipoContrato} con el proveedor {razonSocial}, firmado el {fechaFirma} se encuentra próximo a vencerse en un plazo de {diasRestantes} días.\n\nEn caso de que se desee continuar con el servicio proporcionado por este proveedor, por favor contactar con el área Legal para iniciar oportunamente el proceso de renovación del contrato.\n\nAsí mismo, si cuentas con otro contrato vigente para el mismo servicio, te pedimos enviarlo a Valeria Guzmán con el fin de registrarlo en el padrón de proveedores."
  );
  const [settings, setSettings] = useState({
    reminderDays: 90,
    ccEmails: "valguzman@openbank.mx"
  });

  // Load from local storage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('recordatorios_data');
    const savedMapping = localStorage.getItem('recordatorios_mapping');
    const savedTemplate = localStorage.getItem('recordatorios_template');
    const savedSettings = localStorage.getItem('recordatorios_settings');

    if (savedData) setData(JSON.parse(savedData));
    if (savedMapping) setMapping(JSON.parse(savedMapping));
    if (savedTemplate) setEmailTemplate(savedTemplate);
    if (savedSettings) setSettings(JSON.parse(savedSettings));
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('recordatorios_data', JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem('recordatorios_mapping', JSON.stringify(mapping));
  }, [mapping]);

  useEffect(() => {
    localStorage.setItem('recordatorios_template', emailTemplate);
  }, [emailTemplate]);

  useEffect(() => {
    localStorage.setItem('recordatorios_settings', JSON.stringify(settings));
  }, [settings]);

  return (
    <AppContext.Provider value={{
      data, setData,
      columns, setColumns,
      mapping, setMapping,
      emailTemplate, setEmailTemplate,
      settings, setSettings
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
