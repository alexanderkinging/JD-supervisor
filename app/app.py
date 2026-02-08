"""Flask Application Entry Point"""
from flask import Flask
from flask_cors import CORS
from app.config import Config
from app.database import init_db

def create_app():
    """Application Factory"""
    app = Flask(__name__)
    app.config.from_object(Config)

    # Initialize config
    Config.init_app(app)

    # Enable CORS for frontend
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Register blueprints
    from app.routes import resume, job, session, optimize, interview

    app.register_blueprint(resume.bp, url_prefix='/api/v1/resumes')
    app.register_blueprint(job.bp, url_prefix='/api/v1/jobs')
    app.register_blueprint(session.bp, url_prefix='/api/v1/sessions')
    app.register_blueprint(optimize.bp, url_prefix='/api/v1/optimize')
    app.register_blueprint(interview.bp, url_prefix='/api/v1/interview')

    # Health check endpoints
    @app.route('/health')
    def health():
        return {'status': 'ok', 'message': 'JD-Supervisor API is running'}

    @app.route('/api/v1/health')
    def health_v1():
        return {'status': 'healthy', 'message': 'JD-Supervisor API is running'}

    @app.route('/')
    def index():
        return {
            'name': 'JD-Supervisor API',
            'version': '0.1.0',
            'docs': '/api/v1/docs'
        }

    return app
