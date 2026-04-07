import pymysql

connection = pymysql.connect(
    host="127.0.0.1",
    user="root",
    password="root",
    database="smart_mess"
)

print("Connected successfully!")

connection.close()