from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "Docker Control Center API"
    app_version: str = "1.0.0"
    docker_socket: str = "/var/run/docker.sock"
    basic_auth_username: str = "admin"
    basic_auth_password: str = "admin"
    debug: bool = False

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
