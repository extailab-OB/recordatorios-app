import pythoncom
import win32com.client
import os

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
        print(f"Correo enviado correctamente a {destinatarios}")
        return True
    except Exception as e:
        print(f"Error al enviar correo: {str(e)}")
        return False
    finally:
        # Uninitialize COM library
        pythoncom.CoUninitialize()

if __name__ == "__main__":
    print("Iniciando prueba de envío de correo...")
    enviar_correo_outlook(
        destinatarios="auremauwer@gmail.com",
        cc="",
        asunto="Prueba de envío manual - Recordatorios App",
        cuerpo="Hola,\n\nEste es un correo de prueba enviado manualmente desde el script de Python para verificar la integración con Outlook.\n\nSaludos."
    )
