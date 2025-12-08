import pythoncom
import win32com.client
import sys
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import csv
from datetime import datetime

# Determine if running as script or frozen exe
if getattr(sys, 'frozen', False):
    # PyInstaller creates a temp folder and stores path in _MEIPASS
    base_dir = sys._MEIPASS
    dist_dir = os.path.join(base_dir, 'dist')
else:
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dist_dir = os.path.join(base_dir, '../dist')

app = Flask(__name__, static_folder=os.path.join(dist_dir, 'assets'), template_folder=dist_dir)
CORS(app)

@app.route('/')
def serve_index():
    return send_from_directory(app.template_folder, 'index.html')

@app.route('/<path:path>')
def serve_static_files(path):
    return send_from_directory(app.template_folder, path)

# Ensure log file exists with enhanced headers
LOG_FILE = 'email_log.csv'
if not os.path.exists(LOG_FILE):
    with open(LOG_FILE, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['Date', 'Time', 'To', 'CC', 'RazonSocial', 'Proveedor', 'TipoContrato', 'Subject', 'Status', 'Error'])

def enviar_correo_outlook(destinatarios: str,
                          cc: str,
                          asunto: str,
                          cuerpo: str,
                          adjuntos: list = None):
    """
    Envía un correo mediante Outlook sin mostrar borrador.
    """
    try:
        # Initialize COM library for this thread
        pythoncom.CoInitialize()
        
        outlook = win32com.client.Dispatch('outlook.application')
        mail = outlook.CreateItem(0)

        mail.To = destinatarios
        if cc:
            mail.CC = cc
        mail.Subject = asunto
        mail.Body = cuerpo

        # Adjuntar archivos si existen
        if adjuntos:
            for path in adjuntos:
                if not os.path.isfile(path):
                    raise FileNotFoundError(f"Adjunto no encontrado: {path}")
                mail.Attachments.Add(os.path.abspath(path))

        mail.Send()  # Enviar directamente
        
        # Force sync to ensure email leaves Outbox immediately
        try:
            namespace = outlook.GetNamespace("MAPI")
            namespace.SendAndReceive(True)
        except Exception as sync_error:
            print(f"Warning: Could not force sync: {sync_error}")

        return True, "Correo enviado correctamente"
    except Exception as e:
        return False, str(e)
    finally:
        # Uninitialize COM library
        pythoncom.CoUninitialize()

@app.route('/send-email', methods=['POST'])
def send_email():
    data = request.json
    to_email = data.get('to')
    cc_email = data.get('cc', '')
    subject = data.get('subject')
    body = data.get('body')
    
    # Additional metadata for logging
    razon_social = data.get('razonSocial', 'N/A')
    proveedor = data.get('proveedor', 'N/A')
    tipo_contrato = data.get('tipoContrato', 'N/A')

    if not to_email or not subject or not body:
        return jsonify({'error': 'Missing required fields'}), 400

    success, message = enviar_correo_outlook(to_email, cc_email, subject, body)

    # Enhanced logging with metadata
    now = datetime.now()
    with open(LOG_FILE, 'a', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            now.strftime('%Y-%m-%d'),  # Date
            now.strftime('%H:%M:%S'),  # Time
            to_email,
            cc_email,
            razon_social,
            proveedor,  # New column
            tipo_contrato,
            subject,
            'Success' if success else 'Failed',
            message if not success else ''
        ])

    if success:
        return jsonify({'message': 'Email sent successfully'}), 200
    else:
        return jsonify({'error': message}), 500

@app.route('/email-logs', methods=['GET'])
def get_email_logs():
    """
    Retrieve all email logs for dashboard statistics
    """
    try:
        logs = []
        if os.path.exists(LOG_FILE):
            with open(LOG_FILE, 'r', newline='', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    logs.append(row)
        return jsonify(logs), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/email-logs', methods=['DELETE'])
def clear_email_logs():
    """
    Clear all email logs but keep the file and headers
    """
    try:
        with open(LOG_FILE, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow(['Date', 'Time', 'To', 'CC', 'RazonSocial', 'Proveedor', 'TipoContrato', 'Subject', 'Status', 'Error'])
        return jsonify({'message': 'Logs cleared successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
