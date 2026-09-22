import os
import sys
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
from dotenv import load_dotenv

load_dotenv()

def init_postgres(password=None, host="localhost", port=5432, user="postgres", dbname="thatha_patti_kadai"):
    db_url = os.getenv("DATABASE_URL", "")
    
    # If password is provided as argument or found in env
    if password:
        # Update .env
        env_path = os.path.join(os.path.dirname(__file__), ".env")
        new_url = f"postgresql://{user}:{password}@{host}:{port}/{dbname}"
        with open(env_path, "r", encoding="utf-8") as f:
            content = f.read()
        
        import re
        content = re.sub(r"DATABASE_URL=.*", f"DATABASE_URL={new_url}", content)
        with open(env_path, "w", encoding="utf-8") as f:
            f.write(content)
        os.environ["DATABASE_URL"] = new_url
    else:
        # Parse from DATABASE_URL
        if "@" in db_url:
            parts = db_url.replace("postgresql://", "").split("@")
            user_pass = parts[0].split(":")
            user = user_pass[0]
            password = user_pass[1] if len(user_pass) > 1 else ""
            host_port_db = parts[1].split("/")
            host_port = host_port_db[0].split(":")
            host = host_port[0]
            port = int(host_port[1]) if len(host_port) > 1 else 5432
            if len(host_port_db) > 1:
                dbname = host_port_db[1]

    print(f"Connecting to PostgreSQL server at {host}:{port} as user '{user}'...")
    try:
        conn = psycopg2.connect(
            dbname="postgres",
            user=user,
            password=password,
            host=host,
            port=port
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = conn.cursor()

        # Check if target database exists
        cur.execute("SELECT 1 FROM pg_database WHERE datname = %s;", (dbname,))
        exists = cur.fetchone()
        if not exists:
            print(f"Creating database '{dbname}'...")
            cur.execute(f'CREATE DATABASE "{dbname}";')
            print(f"Database '{dbname}' created successfully.")
        else:
            print(f"Database '{dbname}' already exists.")

        cur.close()
        conn.close()

        # Now seed tables, admin, and menu
        print("Seeding tables, sequence, categories, and initial products...")
        from seed import seed_database
        seed_database()
        print("Setup finished successfully! Your database is ready.")
        return True
    except psycopg2.OperationalError as e:
        print(f"\n[PostgreSQL Connection Error]: {e}")
        print("\nPlease ensure your PostgreSQL user password is correct.")
        print("Usage: python setup_db.py <your_postgres_password>")
        return False

if __name__ == "__main__":
    pwd = sys.argv[1] if len(sys.argv) > 1 else None
    success = init_postgres(password=pwd)
    sys.exit(0 if success else 1)
