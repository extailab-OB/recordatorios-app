import csv
from datetime import datetime

input_file = 'email_log.csv'
output_file = 'email_log_fixed.csv'

new_header = ['Date', 'Time', 'To', 'CC', 'RazonSocial', 'TipoContrato', 'Subject', 'Status', 'Error']

with open(input_file, 'r', newline='', encoding='utf-8') as infile, \
     open(output_file, 'w', newline='', encoding='utf-8') as outfile:
    
    reader = csv.reader(infile)
    writer = csv.writer(outfile)
    
    writer.writerow(new_header)
    
    header = next(reader, None) # Skip original header
    
    for row in reader:
        if len(row) == 6:
            # Old format: Date, To, CC, Subject, Status, Error
            # Date is "YYYY-MM-DD HH:MM:SS"
            try:
                dt = datetime.strptime(row[0], '%Y-%m-%d %H:%M:%S')
                date_str = dt.strftime('%Y-%m-%d')
                time_str = dt.strftime('%H:%M:%S')
            except ValueError:
                # Handle potential parsing errors or different formats
                date_str = row[0].split(' ')[0] if ' ' in row[0] else row[0]
                time_str = row[0].split(' ')[1] if ' ' in row[0] else '00:00:00'

            new_row = [
                date_str,
                time_str,
                row[1], # To
                row[2], # CC
                'N/A',  # RazonSocial
                'N/A',  # TipoContrato
                row[3], # Subject
                row[4], # Status
                row[5]  # Error
            ]
            writer.writerow(new_row)
        elif len(row) >= 9:
            # New format, just write it (maybe trim if > 9)
            writer.writerow(row[:9])

print("CSV normalized.")
