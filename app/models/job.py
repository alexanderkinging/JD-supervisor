"""Job Position Model"""
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, JSON, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum
from app.database import Base

class SourceType(enum.Enum):
    SCREENSHOT = "screenshot"
    TEXT = "text"
    SEARCH = "search"

class JobPosition(Base):
    __tablename__ = 'job_positions'

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey('users.id'), nullable=False, index=True)
    title = Column(String(200), nullable=False)  # 岗位名称
    company = Column(String(200))  # 公司名称
    jd_raw_text = Column(Text)  # 原始JD文本
    jd_parsed = Column(JSON)  # 解析后的结构化数据
    source_type = Column(Enum(SourceType), default=SourceType.TEXT)  # 来源类型
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="job_positions")
    job_sessions = relationship("JobSession", back_populates="job_position")

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'company': self.company,
            'jd_raw_text': self.jd_raw_text,
            'jd_parsed': self.jd_parsed,
            'source_type': self.source_type.value if self.source_type else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
