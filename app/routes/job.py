"""Job Position Routes"""
from flask import Blueprint, request, jsonify
from app.database import SessionLocal
from app.models.job import JobPosition, SourceType
from app.services.claude_service import claude_service
from app.utils.helpers import format_response
import json

bp = Blueprint('job', __name__)

@bp.route('/create', methods=['POST'])
def create_job():
    """创建目标岗位（文本输入）"""
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        title = data.get('title')
        company = data.get('company')
        jd_text = data.get('jd_text')

        if not all([user_id, title, jd_text]):
            return jsonify(format_response(False, error='user_id, title, and jd_text are required')), 400

        # 使用Claude分析JD
        parsed_jd_text = claude_service.analyze_job_description(jd_text)

        # 尝试解析为JSON，如果失败则存储为文本
        try:
            parsed_jd = json.loads(parsed_jd_text)
        except json.JSONDecodeError:
            parsed_jd = {
                "raw_analysis": parsed_jd_text,
                "original_text": jd_text
            }

        # 保存到数据库
        db = SessionLocal()
        try:
            job = JobPosition(
                user_id=user_id,
                title=title,
                company=company,
                jd_raw_text=jd_text,
                jd_parsed=parsed_jd,
                source_type=SourceType.TEXT
            )
            db.add(job)
            db.commit()
            db.refresh(job)

            return jsonify(format_response(
                True,
                data=job.to_dict(),
                message='Job position created successfully'
            )), 201

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500

@bp.route('/<job_id>', methods=['GET'])
def get_job(job_id):
    """获取岗位详情"""
    db = SessionLocal()
    try:
        job = db.query(JobPosition).filter(JobPosition.id == job_id).first()
        if not job:
            return jsonify(format_response(False, error='Job position not found')), 404

        return jsonify(format_response(True, data=job.to_dict()))

    finally:
        db.close()

@bp.route('/ocr', methods=['POST'])
def ocr_job():
    """OCR识别岗位截图（MVP阶段暂不实现）"""
    return jsonify(format_response(
        False,
        error='OCR feature not implemented yet. Please use text input.'
    )), 501

@bp.route('/analyze', methods=['POST'])
def analyze_job():
    """分析岗位能力模型"""
    try:
        data = request.get_json()
        job_id = data.get('job_id')

        if not job_id:
            return jsonify(format_response(False, error='job_id is required')), 400

        db = SessionLocal()
        try:
            job = db.query(JobPosition).filter(JobPosition.id == job_id).first()
            if not job:
                return jsonify(format_response(False, error='Job position not found')), 404

            # 返回已解析的数据
            return jsonify(format_response(
                True,
                data={
                    'job_id': job.id,
                    'title': job.title,
                    'company': job.company,
                    'analysis': job.jd_parsed
                }
            ))

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500
