"""Resume Routes"""
from flask import Blueprint, request, jsonify
from app.database import SessionLocal
from app.models.resume import Resume
from app.services.claude_service import claude_service
from app.utils.helpers import save_upload_file, format_response, read_file_content
import json

bp = Blueprint('resume', __name__)

@bp.route('/upload', methods=['POST'])
def upload_resume():
    """上传简历"""
    try:
        # 检查文件
        if 'file' not in request.files:
            return jsonify(format_response(False, error='No file provided')), 400

        file = request.files['file']
        user_id = request.form.get('user_id')  # MVP阶段简化，直接传user_id

        if not user_id:
            return jsonify(format_response(False, error='user_id is required')), 400

        # 保存文件
        file_path = save_upload_file(file)

        # 读取文件内容
        content = read_file_content(file_path)

        # 使用Claude分析简历
        parsed_content = claude_service.analyze_resume(content)

        # 保存到数据库
        db = SessionLocal()
        try:
            resume = Resume(
                user_id=user_id,
                file_url=file_path,
                parsed_content=json.loads(parsed_content) if parsed_content else {}
            )
            db.add(resume)
            db.commit()
            db.refresh(resume)

            return jsonify(format_response(
                True,
                data=resume.to_dict(),
                message='Resume uploaded successfully'
            )), 201

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500

@bp.route('/<resume_id>', methods=['GET'])
def get_resume(resume_id):
    """获取简历详情"""
    db = SessionLocal()
    try:
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            return jsonify(format_response(False, error='Resume not found')), 404

        return jsonify(format_response(True, data=resume.to_dict()))

    finally:
        db.close()

@bp.route('/parse', methods=['POST'])
def parse_resume():
    """解析简历文本（不上传文件）"""
    try:
        data = request.get_json()
        resume_text = data.get('text')
        user_id = data.get('user_id')

        if not resume_text or not user_id:
            return jsonify(format_response(False, error='text and user_id are required')), 400

        # 使用Claude分析简历
        parsed_content_text = claude_service.analyze_resume(resume_text)

        # 尝试解析为JSON，如果失败则存储为文本
        try:
            parsed_content = json.loads(parsed_content_text)
        except json.JSONDecodeError:
            # 如果不是JSON格式，存储为结构化文本
            parsed_content = {
                "raw_analysis": parsed_content_text,
                "original_text": resume_text
            }

        # 保存到数据库
        db = SessionLocal()
        try:
            resume = Resume(
                user_id=user_id,
                parsed_content=parsed_content
            )
            db.add(resume)
            db.commit()
            db.refresh(resume)

            return jsonify(format_response(
                True,
                data=resume.to_dict(),
                message='Resume parsed successfully'
            )), 201

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500
