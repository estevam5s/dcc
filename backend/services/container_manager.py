import docker
from docker.errors import NotFound
from docker import DockerClient
from typing import List, Dict, Any, Optional
from datetime import datetime
from services.docker_service import get_docker


class ContainerManager:
    @staticmethod
    def list_containers(all: bool = True) -> List[Dict[str, Any]]:
        client = get_docker()
        containers = client.containers.list(all=all)
        return [
            ContainerManager._format_container(c) for c in containers
        ]

    @staticmethod
    def get_container(container_id: str) -> Optional[Dict[str, Any]]:
        client = get_docker()
        try:
            container = client.containers.get(container_id)
            return ContainerManager._format_container(container)
        except NotFound:
            return None

    @staticmethod
    def start_container(container_id: str) -> bool:
        client = get_docker()
        try:
            container = client.containers.get(container_id)
            container.start()
            return True
        except NotFound:
            return False

    @staticmethod
    def stop_container(container_id: str) -> bool:
        client = get_docker()
        try:
            container = client.containers.get(container_id)
            container.stop()
            return True
        except NotFound:
            return False

    @staticmethod
    def restart_container(container_id: str) -> bool:
        client = get_docker()
        try:
            container = client.containers.get(container_id)
            container.restart()
            return True
        except NotFound:
            return False

    @staticmethod
    def remove_container(container_id: str, force: bool = False) -> bool:
        client = get_docker()
        try:
            container = client.containers.get(container_id)
            container.remove(force=force)
            return True
        except NotFound:
            return False

    @staticmethod
    def get_logs(container_id: str, tail: int = 100) -> str:
        client = get_docker()
        try:
            container = client.containers.get(container_id)
            logs = container.logs(tail=tail, stdout=True, stderr=True)
            return logs.decode('utf-8', errors='ignore')
        except NotFound:
            return ""

    @staticmethod
    def get_stats(container_id: str) -> Optional[Dict[str, Any]]:
        client = get_docker()
        try:
            container = client.containers.get(container_id)
            stats = container.stats(stream=False)
            return ContainerManager._format_stats(stats)
        except NotFound:
            return None

    @staticmethod
    def _format_container(container) -> Dict[str, Any]:
        attrs = container.attrs
        state = attrs.get('State', {})
        
        ports = []
        port_bindings = attrs.get('NetworkSettings', {}).get('Ports', {})
        for port, bindings in port_bindings.items():
            if bindings:
                for binding in bindings:
                    ports.append(f"{binding['HostIp']}:{binding['HostPort']}->{port}")

        created = attrs.get('Created', '')
        created_dt = datetime.fromisoformat(created.replace('Z', '+00:00')) if created else datetime.now()
        
        return {
            'id': container.short_id,
            'id_full': container.id,
            'name': container.name,
            'image': attrs.get('Config', {}).get('Image', ''),
            'status': state.get('Status', 'unknown'),
            'state': state.get('State', 'unknown'),
            'ports': ports,
            'created': created_dt.strftime('%Y-%m-%d %H:%M:%S'),
            'created_timestamp': created_dt.timestamp(),
            'command': attrs.get('Config', {}).get('Cmd', []),
        }

    @staticmethod
    def _format_stats(stats: Dict) -> Dict[str, Any]:
        cpu_stats = stats.get('cpu_stats', {})
        precpu_stats = stats.get('precpu_stats', {})
        
        cpu_delta = cpu_stats.get('cpu_usage', {}).get('total_usage', 0) - precpu_stats.get('cpu_usage', {}).get('total_usage', 0)
        system_delta = cpu_stats.get('system_cpu_usage', 0) - precpu_stats.get('system_cpu_usage', 0)
        
        cpu_percent = 0.0
        if system_delta > 0:
            cpu_percent = (cpu_delta / system_delta) * len(cpu_stats.get('cpu_usage', {}).get('percpu_usage', [0])) * 100

        memory_stats = stats.get('memory_stats', {})
        memory_usage = memory_stats.get('usage', 0)
        memory_limit = memory_stats.get('limit', 1)
        memory_percent = (memory_usage / memory_limit) * 100

        return {
            'cpu_percent': round(cpu_percent, 2),
            'memory_usage': memory_usage,
            'memory_limit': memory_limit,
            'memory_percent': round(memory_percent, 2),
            'network_rx': sum(n.get('rx_bytes', 0) for n in stats.get('networks', {}).values()),
            'network_tx': sum(n.get('tx_bytes', 0) for n in stats.get('networks', {}).values()),
        }
