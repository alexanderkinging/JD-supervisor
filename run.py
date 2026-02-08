"""Run Flask Application"""
from app.app import create_app
from app.database import init_db

# Create Flask app
app = create_app()

if __name__ == '__main__':
    # Initialize database on first run
    print("🚀 Starting JD-Supervisor API Server...")
    print("📚 Initializing database...")
    init_db()

    print("\n✅ Server is ready!")
    print("📍 API running at: http://localhost:5000")
    print("🏥 Health check: http://localhost:5000/health")
    print("\n Press CTRL+C to stop\n")

    # Run Flask app
    app.run(
        host='0.0.0.0',
        port=5001,
        debug=True
    )
