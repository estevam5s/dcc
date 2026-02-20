from typing import List, Dict, Any
from services.docker_service import get_docker


class ImageManager:
    @staticmethod
    def list_images() -> List[Dict[str, Any]]:
        client = get_docker()
        images = client.images.list()
        return [ImageManager._format_image(img) for img in images]

    @staticmethod
    def get_image(image_id: str) -> Dict[str, Any]:
        client = get_docker()
        image = client.images.get(image_id)
        return ImageManager._format_image(image)

    @staticmethod
    def remove_image(image_id: str, force: bool = False) -> bool:
        client = get_docker()
        try:
            image = client.images.get(image_id)
            client.images.remove(image_id, force=force)
            return True
        except Exception:
            return False

    @staticmethod
    def pull_image(name: str, tag: str = "latest") -> Dict[str, Any]:
        client = get_docker()
        try:
            image = client.images.pull(name, tag=tag)
            return {'success': True, 'image': ImageManager._format_image(image)}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    @staticmethod
    def _format_image(image) -> Dict[str, Any]:
        return {
            'id': image.short_id.replace('sha256:', ''),
            'id_full': image.id,
            'tags': image.tags,
            'labels': image.labels,
            'created': image.attrs.get('Created', ''),
            'size': image.attrs.get('Size', 0),
            'virtual_size': image.attrs.get('VirtualSize', 0),
        }
