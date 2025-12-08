import pandas as pd
from datetime import datetime, timedelta

# Create dummy data
data = {
    'Razon Social': ['Empresa A', 'Empresa B', 'Empresa C'],
    'Email': ['testA@example.com', 'testB@example.com', 'testC@example.com'],
    'Fecha Vencimiento': [
        (datetime.now() + timedelta(days=10)).strftime('%d/%m/%Y'), # Critical
        (datetime.now() + timedelta(days=5)).strftime('%d/%m/%Y'),  # Critical
        (datetime.now() + timedelta(days=20)).strftime('%d/%m/%Y')  # Critical
    ],
    'Tipo Contrato': ['Servicios', 'Arrendamiento', 'Licencia'],
    'Fecha Firma': ['01/01/2023', '01/02/2023', '01/03/2023']
}

df = pd.DataFrame(data)
df.to_excel('test_data.xlsx', index=False)
print("Created test_data.xlsx")
