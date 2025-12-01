"""
Authentication service - handles user registration and login
Uses in-memory storage (dict) for demo purposes
"""

import bcrypt
import secrets
from typing import Optional, Dict

# In-memory user storage
# Format: {email: {name, password_hash}}
users_db: Dict[str, dict] = {}

# In-memory session storage
# Format: {session_id: {email, name}}
sessions_db: Dict[str, dict] = {}


def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')


def verify_password(password: str, hashed: str) -> bool:
    """Verify a password against its hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))


def register_user(name: str, email: str, password: str) -> Optional[dict]:
    """
    Register a new user
    Returns user data if successful, None if email already exists
    """
    if email in users_db:
        return None
    
    password_hash = hash_password(password)
    users_db[email] = {
        'name': name,
        'email': email,
        'password_hash': password_hash
    }
    
    return {'name': name, 'email': email}


def login_user(email: str, password: str) -> Optional[str]:
    """
    Login user and create session
    Returns session_id if successful, None if credentials invalid
    """
    user = users_db.get(email)
    
    if not user:
        return None
    
    if not verify_password(password, user['password_hash']):
        return None
    
    # Create session
    session_id = secrets.token_urlsafe(32)
    sessions_db[session_id] = {
        'email': email,
        'name': user['name']
    }
    
    return session_id


def get_user_by_session(session_id: str) -> Optional[dict]:
    """Get user data from session_id"""
    return sessions_db.get(session_id)


def logout_user(session_id: str) -> bool:
    """Logout user and remove session"""
    if session_id in sessions_db:
        del sessions_db[session_id]
        return True
    return False