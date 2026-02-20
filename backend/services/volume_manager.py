from typing import List, Dict, Any
from services.docker_service import get_docker


class VolumeManager:
    @staticmethod
    def list_volumes() -> List[Dict[str, Any]]:
        client = get_docker()
        volumes = client.volumes.list()
        return [VolumeManager._format_volume(v) for v in volumes]

    @staticmethod
    def get_volume(name: str) -> Dict[str, Any]:
        client = get_docker()
        volume = client.volumes.get(name)
        return VolumeManager._format_volume(volume)

    @staticmethod
    def remove_volume(name: str, force: bool = False) -> bool:
        client = get_docker()
        try:
            volume = client.volumes.get(name)
            volume.remove(force=force)
            return True
        except Exception:
            return False

    @staticmethod
    def create_volume(name: str, driver: str = "local") -> Dict[str, Any]:
        client = get_docker()
        volume = client.volumes.create(name, driver=driver)
        return VolumeManager._format_volume(volume)

    @staticmethod
    def _format_volume(volume) -> Dict[str, Any]:
        return {
            'name': volume.name,
            'driver': volume.attrs.get('Driver', 'local'),
            'mountpoint': volume.attrs.get('Mountpoint', ''),
            'scope': volume.attrs.get('Scope', 'local'),
            'created': volume.attrs.get('CreatedAt', ''),
        }
