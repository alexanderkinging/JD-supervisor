"""Session and Interview Models"""
from sqlalchemy import Column, String, Text, Integer, Boolean, DateTime, ForeignKey, JSON, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum
from app.database import Base

class SessionStatus(enum.Enum):
    ACTIVE = "active"
    ARCHIVED = "archived"

class JobSession(Base):
    """求职会话表 - 关联岗位和简历"""
    __tablename__ = 'job_sessions'

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey('users.id'), nullable=False, index=True)
    job_position_id = Column(String(36), ForeignKey('job_positions.id'), nullable=False)
    resume_id = Column(String(36), ForeignKey('resumes.id'), nullable=False)
    status = Column(Enum(SessionStatus), default=SessionStatus.ACTIVE)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="job_sessions")
    job_position = relationship("JobPosition", back_populates="job_sessions")
    resume = relationship("Resume", back_populates="job_sessions")
    optimizations = relationship("ResumeOptimization", back_populates="session", cascade="all, delete-orphan")
    interview_configs = relationship("InterviewConfig", back_populates="session", cascade="all, delete-orphan")
    mock_interviews = relationship("MockInterview", back_populates="session", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'job_position_id': self.job_position_id,
            'resume_id': self.resume_id,
            'status': self.status.value if self.status else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class ResumeOptimization(Base):
    """简历优化建议表"""
    __tablename__ = 'resume_optimizations'

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String(36), ForeignKey('job_sessions.id'), nullable=False, index=True)
    optimization_content = Column(JSON)  # 优化建议内容
    applied = Column(Boolean, default=False)  # 是否采纳
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    session = relationship("JobSession", back_populates="optimizations")

    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'optimization_content': self.optimization_content,
            'applied': self.applied,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class InterviewConfig(Base):
    """面试配置表"""
    __tablename__ = 'interview_configs'

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String(36), ForeignKey('job_sessions.id'), nullable=False, index=True)
    total_rounds = Column(Integer, default=3)  # 总轮次
    rounds_config = Column(JSON)  # 每轮配置
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    session = relationship("JobSession", back_populates="interview_configs")

    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'total_rounds': self.total_rounds,
            'rounds_config': self.rounds_config,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class MockInterview(Base):
    """模拟面试记录表"""
    __tablename__ = 'mock_interviews'

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String(36), ForeignKey('job_sessions.id'), nullable=False, index=True)
    round_number = Column(Integer, nullable=False)  # 第几轮
    interviewer_persona = Column(String(50))  # 面试官人格
    conversation_history = Column(JSON)  # 对话历史
    evaluation = Column(JSON)  # 面试评价
    passed = Column(Boolean)  # 是否通过
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime)

    # Relationships
    session = relationship("JobSession", back_populates="mock_interviews")

    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'round_number': self.round_number,
            'interviewer_persona': self.interviewer_persona,
            'conversation_history': self.conversation_history,
            'evaluation': self.evaluation,
            'passed': self.passed,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }
