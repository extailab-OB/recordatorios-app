import pythoncom
import win32com.client
from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import csv
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Ensure log file exists
LOG_FILE = 'email_log.csv'
if not os.path.exists(LOG_FILE):
    with open(LOG_FILE, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['Date', 'To', 'CC', 'Subject', 'Status', 'Error'])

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

    if not to_email or not subject or not body:
        return jsonify({'error': 'Missing required fields'}), 400

    success, message = enviar_correo_outlook(to_email, cc_email, subject, body)

    # Log the attempt
    with open(LOG_FILE, 'a', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            to_email,
            cc_email,
            subject,
            'Success' if success else 'Failed',
            message if not success else ''
        ])

    if success:
        return jsonify({'message': 'Email sent successfully'}), 200
    else:
        return jsonify({'error': message}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
