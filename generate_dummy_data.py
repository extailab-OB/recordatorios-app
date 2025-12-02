import pandas as pd
from datetime import datetime, timedelta
import random

# Define headers
headers = [
    'Proveedor', 'Area', 'Razón social', 'Tipo contrato',
    'Objeto Contrato', 'Firma de terminación', 'Fecha de firma',
    'Vigencia', 'Dias de vigencia de contrato', 'Owner'
]

# Helper to format date
def format_date(d):
    return d.strftime('%d/%m/%Y')

# Generate sample data
data = []
base_date = datetime.now()

# 1. Expired (Vencidos) - 5 items
for i in range(5):
    end_date = base_date - timedelta(days=random.randint(1, 100))
    start_date = end_date - timedelta(days=365)
    data.append([
        f'Proveedor Vencido {i+1}', 'IT', f'Empresa Vencida S.A. {i+1}', 'Servicios',
        'Mantenimiento', format_date(end_date), format_date(start_date),
        '1 año', -((base_date - end_date).days), 'test_vencido@example.com'
    ])

# 2. Critical (Críticos < 30 days) - 5 items
for i in range(5):
    end_date = base_date + timedelta(days=random.randint(1, 29))
    start_date = end_date - timedelta(days=365)
    data.append([
        f'Proveedor Crítico {i+1}', 'HR', f'Empresa Crítica S.A. {i+1}', 'Licencia',
        'Software', format_date(end_date), format_date(start_date),
        '1 año', (end_date - base_date).days, 'test_critico@example.com'
    ])

# 3. Urgent (Urgentes 30-60 days) - 5 items
for i in range(5):
    end_date = base_date + timedelta(days=random.randint(30, 60))
    start_date = end_date - timedelta(days=365)
    data.append([
        f'Proveedor Urgente {i+1}', 'Legal', f'Empresa Urgente S.A. {i+1}', 'Arrendamiento',
        'Oficinas', format_date(end_date), format_date(start_date),
        '1 año', (end_date - base_date).days, 'test_urgente@example.com'
    ])

# 4. Warning (Atención 61-90 days) - 5 items
for i in range(5):
    end_date = base_date + timedelta(days=random.randint(61, 90))
    start_date = end_date - timedelta(days=365)
    data.append([
        f'Proveedor Atención {i+1}', 'Ops', f'Empresa Atención S.A. {i+1}', 'Suministro',
        'Papelería', format_date(end_date), format_date(start_date),
        '1 año', (end_date - base_date).days, 'test_atencion@example.com'
    ])

# 5. Safe (Seguros > 90 days) - 5 items
for i in range(5):
    end_date = base_date + timedelta(days=random.randint(91, 365))
    start_date = end_date - timedelta(days=365)
    data.append([
        f'Proveedor Seguro {i+1}', 'Marketing', f'Empresa Segura S.A. {i+1}', 'Publicidad',
        'Campaña', format_date(end_date), format_date(start_date),
        '1 año', (end_date - base_date).days, 'test_seguro@example.com'
    ])

# Create DataFrame
df = pd.DataFrame(data, columns=headers)

# Save to Excel
output_path = 'datos_prueba_recordatorios.xlsx'
df.to_excel(output_path, index=False)

print(f"File created: {output_path}")
