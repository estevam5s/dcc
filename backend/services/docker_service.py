import docker
from docker import DockerClient
from typing import Optional
from config.settings import get_settings


class DockerService:
    _client: Optional[DockerClient] = None

    @classmethod
    def get_client(cls) -> DockerClient:
        if cls._client is None:
            settings = get_settings()
            cls._client = docker.DockerClient(
                base_url=f"unix://{settings.docker_socket}"
            )
        return cls._client

    @classmethod
    def close(cls):
        if cls._client:
            cls._client.close()
            cls._client = None


def get_docker() -> DockerClient:
    return DockerService.get_client()
