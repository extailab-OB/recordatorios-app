# Sistema de Recordatorios y Gestor de Correos

Este proyecto es una aplicación web para gestionar recordatorios de contratos y enviar correos electrónicos de notificación (individuales o por lotes) utilizando Outlook.

## Requisitos Previos

Para ejecutar este proyecto necesitas tener instalado:

1.  **Node.js** (para el frontend): [Descargar aquí](https://nodejs.org/)
2.  **Python** (para el backend): [Descargar aquí](https://www.python.org/)
3.  **Outlook** (aplicación de escritorio) debe estar instalado y configurado en la máquina, ya que el envío de correos se realiza a través de la automatización de Outlook.

## Instalación

Sigue estos pasos para preparar el entorno:

### 1. Clonar o Descargar el Código
Descarga el código fuente en tu computadora.

### 2. Configurar el Backend (Servidor Python)
Abre una terminal en la carpeta raíz del proyecto y ejecuta:

```bash
# Instalar las dependencias de Python
pip install -r requirements.txt
```

### 3. Configurar el Frontend (Interfaz React)
En la misma terminal (o en una nueva), ejecuta:

```bash
# Instalar las dependencias de Node.js
npm install
```

## Ejecución

Para usar la aplicación, necesitas correr dos procesos simultáneamente (puedes usar dos terminales):

### Terminal 1: Servidor Backend
```bash
# Ejecutar desde la carpeta raíz
python server/app.py
# O si tienes el lanzador de Windows:
py server/app.py
```
*Deberías ver un mensaje indicando que el servidor corre en `http://127.0.0.1:5000`.*

### Terminal 2: Interfaz Frontend
```bash
# Ejecutar desde la carpeta raíz
npm run dev
```
*Esto iniciará la aplicación, generalmente en `http://localhost:5173`. Abre esa dirección en tu navegador.*

## Uso Básico

1.  **Cargar Archivo:** Sube tu archivo Excel con la información de los contratos.
2.  **Mapeo de Columnas:** Selecciona qué columnas del Excel corresponden a los datos requeridos (Email, Fecha de Vencimiento, Razón Social, etc.).
3.  **Dashboard:** Visualiza el estado de los contratos (Vencidos, Críticos, Urgentes, etc.).
4.  **Gestor de Envíos:**
    *   Haz clic en el botón de envío (avión de papel) para abrir el gestor.
    *   Revisa los correos generados.
    *   Edita el destinatario ("Para") o el cuerpo del mensaje si es necesario.
    *   Usa **"Enviar Este Correo"** para envíos individuales.
    *   Usa **"Enviar Todos"** para procesar todo el grupo actual (requiere confirmación).

## Solución de Problemas

*   **Error al enviar correos:** Asegúrate de que la aplicación de escritorio de Outlook esté abierta o al menos iniciada sesión en el equipo.
*   **Página en blanco:** Verifica que tanto el servidor Python como el proceso de Node.js estén corriendo sin errores en sus respectivas terminales.
