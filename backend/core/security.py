from fastapi import HTTPException, Security, status
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from config.settings import get_settings


security = HTTPBasic()


def verify_credentials(credentials: HTTPBasicCredentials = Security(security)) -> bool:
    settings = get_settings()
    
    if credentials.username == settings.basic_auth_username and credentials.password == settings.basic_auth_password:
        return True
    
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid credentials",
        headers={"WWW-Authenticate": "Basic"},
    )
