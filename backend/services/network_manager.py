from typing import List, Dict, Any
from services.docker_service import get_docker


class NetworkManager:
    @staticmethod
    def list_networks() -> List[Dict[str, Any]]:
        client = get_docker()
        networks = client.networks.list()
        return [NetworkManager._format_network(n) for n in networks]

    @staticmethod
    def get_network(network_id: str) -> Dict[str, Any]:
        client = get_docker()
        network = client.networks.get(network_id)
        return NetworkManager._format_network(network)

    @staticmethod
    def remove_network(network_id: str) -> bool:
        client = get_docker()
        try:
            network = client.networks.get(network_id)
            network.remove()
            return True
        except Exception:
            return False

    @staticmethod
    def create_network(name: str, driver: str = "bridge") -> Dict[str, Any]:
        client = get_docker()
        network = client.networks.create(name, driver=driver)
        return NetworkManager._format_network(network)

    @staticmethod
    def _format_network(network) -> Dict[str, Any]:
        containers = []
        if hasattr(network, 'containers') and isinstance(network.containers, dict):
            containers = list(network.containers.keys())
        
        ipam_config = network.attrs.get('IPAM', {}).get('Config')
        subnet = ''
        gateway = ''
        if ipam_config and isinstance(ipam_config, list) and len(ipam_config) > 0:
            subnet = ipam_config[0].get('Subnet', '')
            gateway = ipam_config[0].get('Gateway', '')
        
        return {
            'id': network.short_id,
            'id_full': network.id,
            'name': network.name,
            'driver': network.attrs.get('Driver', ''),
            'scope': network.attrs.get('Scope', ''),
            'subnet': subnet,
            'gateway': gateway,
            'containers': containers,
        }
