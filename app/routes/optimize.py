"""Optimization Routes"""
from flask import Blueprint, request, jsonify
from app.database import SessionLocal
from app.models.session import JobSession, ResumeOptimization
from app.services.claude_service import claude_service
from app.utils.helpers import format_response
import json

bp = Blueprint('optimize', __name__)

@bp.route('/analyze', methods=['POST'])
def analyze_match():
    """分析简历与岗位匹配度"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')

        if not session_id:
            return jsonify(format_response(False, error='session_id is required')), 400

        db = SessionLocal()
        try:
            session = db.query(JobSession).filter(JobSession.id == session_id).first()
            if not session:
                return jsonify(format_response(False, error='Session not found')), 404

            # 获取简历和岗位数据
            resume_data = json.dumps(session.resume.parsed_content, ensure_ascii=False)
            job_data = json.dumps(session.job_position.jd_parsed, ensure_ascii=False)

            # 生成优化建议
            suggestions = claude_service.generate_optimization_suggestions(resume_data, job_data)

            # 保存优化建议
            optimization = ResumeOptimization(
                session_id=session_id,
                optimization_content=json.loads(suggestions) if suggestions else {}
            )
            db.add(optimization)
            db.commit()
            db.refresh(optimization)

            return jsonify(format_response(
                True,
                data=optimization.to_dict(),
                message='Analysis completed successfully'
            ))

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500

@bp.route('/suggestions', methods=['GET'])
def get_suggestions():
    """获取优化建议"""
    session_id = request.args.get('session_id')
    if not session_id:
        return jsonify(format_response(False, error='session_id is required')), 400

    db = SessionLocal()
    try:
        optimizations = db.query(ResumeOptimization).filter(
            ResumeOptimization.session_id == session_id
        ).order_by(ResumeOptimization.created_at.desc()).all()

        data = [opt.to_dict() for opt in optimizations]

        return jsonify(format_response(True, data=data))

    finally:
        db.close()

@bp.route('/apply', methods=['POST'])
def apply_suggestion():
    """标记优化建议为已采纳"""
    try:
        data = request.get_json()
        optimization_id = data.get('optimization_id')

        if not optimization_id:
            return jsonify(format_response(False, error='optimization_id is required')), 400

        db = SessionLocal()
        try:
            optimization = db.query(ResumeOptimization).filter(
                ResumeOptimization.id == optimization_id
            ).first()

            if not optimization:
                return jsonify(format_response(False, error='Optimization not found')), 404

            optimization.applied = True
            db.commit()

            return jsonify(format_response(
                True,
                data=optimization.to_dict(),
                message='Suggestion applied successfully'
            ))

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500
