"""Session Routes"""
from flask import Blueprint, request, jsonify
from app.database import SessionLocal
from app.models.session import JobSession, SessionStatus
from app.models.resume import Resume
from app.models.job import JobPosition
from app.utils.helpers import format_response

bp = Blueprint('session', __name__)

@bp.route('/create', methods=['POST'])
def create_session():
    """创建求职会话"""
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        job_position_id = data.get('job_position_id')
        resume_id = data.get('resume_id')

        if not all([user_id, job_position_id, resume_id]):
            return jsonify(format_response(
                False,
                error='user_id, job_position_id, and resume_id are required'
            )), 400

        db = SessionLocal()
        try:
            # 验证岗位和简历是否存在
            job = db.query(JobPosition).filter(JobPosition.id == job_position_id).first()
            resume = db.query(Resume).filter(Resume.id == resume_id).first()

            if not job:
                return jsonify(format_response(False, error='Job position not found')), 404
            if not resume:
                return jsonify(format_response(False, error='Resume not found')), 404

            # 创建会话
            session = JobSession(
                user_id=user_id,
                job_position_id=job_position_id,
                resume_id=resume_id
            )
            db.add(session)
            db.commit()
            db.refresh(session)

            return jsonify(format_response(
                True,
                data=session.to_dict(),
                message='Session created successfully'
            )), 201

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500

@bp.route('/<session_id>', methods=['GET'])
def get_session(session_id):
    """获取会话详情"""
    db = SessionLocal()
    try:
        session = db.query(JobSession).filter(JobSession.id == session_id).first()
        if not session:
            return jsonify(format_response(False, error='Session not found')), 404

        # 包含关联数据
        data = session.to_dict()
        data['job_position'] = session.job_position.to_dict() if session.job_position else None
        data['resume'] = session.resume.to_dict() if session.resume else None

        return jsonify(format_response(True, data=data))

    finally:
        db.close()

@bp.route('/list', methods=['GET'])
def list_sessions():
    """获取用户所有会话"""
    user_id = request.args.get('user_id')
    if not user_id:
        return jsonify(format_response(False, error='user_id is required')), 400

    db = SessionLocal()
    try:
        sessions = db.query(JobSession).filter(
            JobSession.user_id == user_id
        ).order_by(JobSession.created_at.desc()).all()

        data = [session.to_dict() for session in sessions]

        return jsonify(format_response(True, data=data))

    finally:
        db.close()

@bp.route('/<session_id>/archive', methods=['PUT'])
def archive_session(session_id):
    """归档会话"""
    db = SessionLocal()
    try:
        session = db.query(JobSession).filter(JobSession.id == session_id).first()
        if not session:
            return jsonify(format_response(False, error='Session not found')), 404

        session.status = SessionStatus.ARCHIVED
        db.commit()

        return jsonify(format_response(
            True,
            data=session.to_dict(),
            message='Session archived successfully'
        ))

    finally:
        db.close()
