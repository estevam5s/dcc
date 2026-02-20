from fastapi import APIRouter
from services.container_manager import ContainerManager
from services.image_manager import ImageManager
from services.volume_manager import VolumeManager
from services.network_manager import NetworkManager


router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("")
def get_stats():
    containers = ContainerManager.list_containers(all=True)
    images = ImageManager.list_images()
    volumes = VolumeManager.list_volumes()
    networks = NetworkManager.list_networks()
    
    running_containers = [c for c in containers if c['state'] == 'running']
    
    total_cpu = 0.0
    total_memory = 0
    total_memory_limit = 0
    
    for container in running_containers:
        stats = ContainerManager.get_stats(container['id_full'])
        if stats:
            total_cpu += stats.get('cpu_percent', 0)
            total_memory += stats.get('memory_usage', 0)
            total_memory_limit += stats.get('memory_limit', 0)
    
    total_size = sum(img.get('size', 0) for img in images)
    
    return {
        'containers': {
            'total': len(containers),
            'running': len(running_containers),
            'stopped': len(containers) - len(running_containers),
        },
        'images': {
            'total': len(images),
            'total_size': total_size,
        },
        'volumes': {
            'total': len(volumes),
        },
        'networks': {
            'total': len(networks),
        },
        'resources': {
            'cpu_percent': round(total_cpu, 2),
            'memory_usage': total_memory,
            'memory_limit': total_memory_limit,
            'memory_percent': round((total_memory / total_memory_limit * 100) if total_memory_limit > 0 else 0, 2),
        }
    }
