import sqlite3
db = sqlite3.connect('/home/tuno/Belgeler/denek/dast-test-app/backend/database.sqlite')
cursor = db.cursor()
cursor.execute("SELECT username, password FROM users")
for row in cursor.fetchall():
    print(row)
