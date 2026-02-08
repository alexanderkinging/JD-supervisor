"""Test Script - Verify Installation"""
import sys

def test_imports():
    """Test if all required packages are installed"""
    print("🔍 Testing package imports...")

    packages = [
        ('flask', 'Flask'),
        ('flask_cors', 'Flask-CORS'),
        ('sqlalchemy', 'SQLAlchemy'),
        ('anthropic', 'Anthropic'),
        ('dotenv', 'python-dotenv'),
        ('pydantic', 'Pydantic')
    ]

    failed = []

    for package, name in packages:
        try:
            __import__(package)
            print(f"  ✅ {name}")
        except ImportError:
            print(f"  ❌ {name} - NOT INSTALLED")
            failed.append(name)

    if failed:
        print(f"\n❌ Missing packages: {', '.join(failed)}")
        print("\nPlease run: pip3 install -r requirements.txt")
        return False
    else:
        print("\n✅ All packages installed successfully!")
        return True

def test_project_structure():
    """Test if project structure is correct"""
    print("\n🔍 Testing project structure...")

    import os
    from pathlib import Path

    base_dir = Path(__file__).parent

    required_dirs = [
        'app',
        'app/models',
        'app/routes',
        'app/services',
        'app/utils',
        'data',
        'data/uploads',
        'docs'
    ]

    required_files = [
        'app/__init__.py',
        'app/app.py',
        'app/config.py',
        'app/database.py',
        'run.py',
        'init_db.py',
        'requirements.txt',
        '.env.example'
    ]

    all_good = True

    for dir_path in required_dirs:
        full_path = base_dir / dir_path
        if full_path.exists():
            print(f"  ✅ {dir_path}/")
        else:
            print(f"  ❌ {dir_path}/ - MISSING")
            all_good = False

    for file_path in required_files:
        full_path = base_dir / file_path
        if full_path.exists():
            print(f"  ✅ {file_path}")
        else:
            print(f"  ❌ {file_path} - MISSING")
            all_good = False

    if all_good:
        print("\n✅ Project structure is correct!")
    else:
        print("\n❌ Some files or directories are missing!")

    return all_good

def test_env_file():
    """Test if .env file exists"""
    print("\n🔍 Testing environment configuration...")

    from pathlib import Path
    env_file = Path(__file__).parent / '.env'

    if env_file.exists():
        print("  ✅ .env file exists")

        # Check if API key is configured
        with open(env_file, 'r') as f:
            content = f.read()
            if 'CLAUDE_API_KEY=' in content and 'your-claude-api-key-here' not in content:
                print("  ✅ CLAUDE_API_KEY is configured")
                return True
            else:
                print("  ⚠️  CLAUDE_API_KEY not configured yet")
                print("     Please edit .env and add your API key")
                return False
    else:
        print("  ❌ .env file not found")
        print("     Please run: cp .env.example .env")
        return False

def main():
    """Run all tests"""
    print("=" * 50)
    print("JD-Supervisor Installation Test")
    print("=" * 50)

    results = []

    results.append(test_imports())
    results.append(test_project_structure())
    results.append(test_env_file())

    print("\n" + "=" * 50)
    if all(results):
        print("✅ All tests passed! You're ready to start.")
        print("\nNext steps:")
        print("  1. python3 init_db.py")
        print("  2. python3 run.py")
    else:
        print("❌ Some tests failed. Please fix the issues above.")
        sys.exit(1)
    print("=" * 50)

if __name__ == '__main__':
    main()
