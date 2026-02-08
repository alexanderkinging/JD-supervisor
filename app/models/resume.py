"""Resume Model"""
from sqlalchemy import Column, String, Text, Integer, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from app.database import Base

class Resume(Base):
    __tablename__ = 'resumes'

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey('users.id'), nullable=False, index=True)
    file_url = Column(Text)  # 文件存储路径
    parsed_content = Column(JSON)  # 解析后的结构化数据
    version = Column(Integer, default=1)  # 版本号
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="resumes")
    job_sessions = relationship("JobSession", back_populates="resume")

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'file_url': self.file_url,
            'parsed_content': self.parsed_content,
            'version': self.version,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
