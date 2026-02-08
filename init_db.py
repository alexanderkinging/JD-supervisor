"""Initialize Database"""
from app.database import init_db, engine, Base
from app.models import User, Resume, JobPosition, JobSession

def main():
    """Create all database tables"""
    print("Initializing database...")
    print(f"Database URL: {engine.url}")

    # Create tables
    Base.metadata.create_all(bind=engine)

    print("✅ Database initialized successfully!")
    print("\nCreated tables:")
    for table in Base.metadata.sorted_tables:
        print(f"  - {table.name}")

if __name__ == '__main__':
    main()
