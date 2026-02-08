"""Helper Functions"""
import os
import uuid
from werkzeug.utils import secure_filename
from app.config import Config

def allowed_file(filename):
    """检查文件扩展名是否允许"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in Config.ALLOWED_EXTENSIONS

def save_upload_file(file):
    """
    保存上传的文件

    Args:
        file: Flask request.files中的文件对象

    Returns:
        文件保存路径（相对路径）
    """
    if file and allowed_file(file.filename):
        # 生成唯一文件名
        ext = file.filename.rsplit('.', 1)[1].lower()
        filename = f"{uuid.uuid4()}.{ext}"
        filepath = Config.UPLOAD_FOLDER / filename

        # 保存文件
        file.save(str(filepath))

        # 返回相对路径
        return f"uploads/{filename}"

    raise ValueError("Invalid file type")

def read_file_content(filepath):
    """读取文件内容"""
    full_path = Config.UPLOAD_FOLDER.parent / filepath

    if not full_path.exists():
        raise FileNotFoundError(f"File not found: {filepath}")

    # 根据文件类型读取
    ext = filepath.rsplit('.', 1)[1].lower()

    if ext == 'txt':
        with open(full_path, 'r', encoding='utf-8') as f:
            return f.read()
    elif ext == 'pdf':
        # TODO: 实现PDF解析
        return "PDF parsing not implemented yet"
    elif ext in ['doc', 'docx']:
        # TODO: 实现Word文档解析
        return "Word document parsing not implemented yet"
    else:
        raise ValueError(f"Unsupported file type: {ext}")

def format_response(success=True, data=None, message=None, error=None):
    """
    统一API响应格式

    Args:
        success: 是否成功
        data: 返回数据
        message: 提示信息
        error: 错误信息

    Returns:
        格式化的响应字典
    """
    response = {
        'success': success,
        'data': data,
        'message': message,
        'error': error
    }
    return {k: v for k, v in response.items() if v is not None}
