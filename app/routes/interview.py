"""Interview Routes"""
from flask import Blueprint, request, jsonify
from app.database import SessionLocal
from app.models.session import JobSession, InterviewConfig, MockInterview
from app.services.claude_service import claude_service
from app.utils.helpers import format_response
from datetime import datetime
import json

bp = Blueprint('interview', __name__)

@bp.route('/prepare', methods=['POST'])
def prepare_interview():
    """生成面试准备文档"""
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

            # 获取数据
            resume_data = json.dumps(session.resume.parsed_content, ensure_ascii=False)
            job_data = json.dumps(session.job_position.jd_parsed, ensure_ascii=False)

            # 生成面试准备文档
            preparation_doc = claude_service.generate_interview_preparation(
                resume_data,
                job_data
            )

            return jsonify(format_response(
                True,
                data={
                    'session_id': session_id,
                    'preparation_document': preparation_doc
                },
                message='Interview preparation document generated'
            ))

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500

@bp.route('/config', methods=['POST'])
def config_interview():
    """配置面试轮次"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        total_rounds = data.get('total_rounds', 3)
        rounds_config = data.get('rounds_config', [])

        if not session_id:
            return jsonify(format_response(False, error='session_id is required')), 400

        # 默认配置
        if not rounds_config:
            rounds_config = [
                {"round": 1, "persona": "HR", "focus": "基本情况、沟通能力"},
                {"round": 2, "persona": "技术面试官", "focus": "技术能力、项目经验"},
                {"round": 3, "persona": "技术总监", "focus": "技术深度、架构思维"}
            ]

        db = SessionLocal()
        try:
            config = InterviewConfig(
                session_id=session_id,
                total_rounds=total_rounds,
                rounds_config=rounds_config
            )
            db.add(config)
            db.commit()
            db.refresh(config)

            return jsonify(format_response(
                True,
                data=config.to_dict(),
                message='Interview config saved successfully'
            )), 201

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500

@bp.route('/mock/start', methods=['POST'])
def start_mock_interview():
    """开始模拟面试"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        round_number = data.get('round_number', 1)

        if not session_id:
            return jsonify(format_response(False, error='session_id is required')), 400

        db = SessionLocal()
        try:
            # 获取面试配置
            config = db.query(InterviewConfig).filter(
                InterviewConfig.session_id == session_id
            ).first()

            if not config:
                return jsonify(format_response(False, error='Interview config not found')), 404

            # 获取当前轮次配置
            round_config = next(
                (r for r in config.rounds_config if r['round'] == round_number),
                config.rounds_config[0]
            )

            # 创建面试记录
            interview = MockInterview(
                session_id=session_id,
                round_number=round_number,
                interviewer_persona=round_config.get('persona', 'HR'),
                conversation_history=[]
            )
            db.add(interview)
            db.commit()
            db.refresh(interview)

            # 生成开场白
            opening = f"你好，我是{round_config.get('persona')}，今天由我来面试你。请先做一个简单的自我介绍吧。"

            return jsonify(format_response(
                True,
                data={
                    'interview_id': interview.id,
                    'round_number': round_number,
                    'interviewer_persona': interview.interviewer_persona,
                    'opening_message': opening
                },
                message='Mock interview started'
            )), 201

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500

@bp.route('/mock/chat', methods=['POST'])
def mock_interview_chat():
    """面试对话"""
    try:
        data = request.get_json()
        interview_id = data.get('interview_id')
        user_message = data.get('message')

        if not all([interview_id, user_message]):
            return jsonify(format_response(False, error='interview_id and message are required')), 400

        db = SessionLocal()
        try:
            interview = db.query(MockInterview).filter(MockInterview.id == interview_id).first()
            if not interview:
                return jsonify(format_response(False, error='Interview not found')), 404

            # 更新对话历史
            conversation = interview.conversation_history or []
            conversation.append({"role": "user", "content": user_message})

            # 调用Claude生成回复
            ai_response = claude_service.mock_interview_chat(
                conversation,
                interview.interviewer_persona,
                interview.round_number
            )

            conversation.append({"role": "assistant", "content": ai_response})

            # 保存对话历史
            interview.conversation_history = conversation
            db.commit()

            return jsonify(format_response(
                True,
                data={
                    'interview_id': interview_id,
                    'ai_response': ai_response
                }
            ))

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500

@bp.route('/mock/end', methods=['POST'])
def end_mock_interview():
    """结束模拟面试"""
    try:
        data = request.get_json()
        interview_id = data.get('interview_id')
        passed = data.get('passed', True)

        if not interview_id:
            return jsonify(format_response(False, error='interview_id is required')), 400

        db = SessionLocal()
        try:
            interview = db.query(MockInterview).filter(MockInterview.id == interview_id).first()
            if not interview:
                return jsonify(format_response(False, error='Interview not found')), 404

            interview.passed = passed
            interview.completed_at = datetime.utcnow()

            # TODO: 生成面试评价
            interview.evaluation = {
                "overall": "面试表现良好",
                "strengths": ["沟通清晰", "技术扎实"],
                "improvements": ["可以更深入展开项目细节"]
            }

            db.commit()

            return jsonify(format_response(
                True,
                data=interview.to_dict(),
                message='Interview ended successfully'
            ))

        finally:
            db.close()

    except Exception as e:
        return jsonify(format_response(False, error=str(e))), 500

@bp.route('/history/<session_id>', methods=['GET'])
def get_interview_history(session_id):
    """获取面试历史"""
    db = SessionLocal()
    try:
        interviews = db.query(MockInterview).filter(
            MockInterview.session_id == session_id
        ).order_by(MockInterview.created_at.desc()).all()

        data = [interview.to_dict() for interview in interviews]

        return jsonify(format_response(True, data=data))

    finally:
        db.close()
