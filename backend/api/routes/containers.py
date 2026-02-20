from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from services.container_manager import ContainerManager


router = APIRouter(prefix="/api/containers", tags=["containers"])


class ContainerResponse(BaseModel):
    id: str
    id_full: str
    name: str
    image: str
    status: str
    state: str
    ports: List[str]
    created: str
    created_timestamp: float
    command: List[str]


class ContainerListResponse(BaseModel):
    containers: List[ContainerResponse]
    total: int
    running: int
    stopped: int


@router.get("", response_model=ContainerListResponse)
def list_containers(all_containers: bool = True):
    containers = ContainerManager.list_containers(all=all_containers)
    running = sum(1 for c in containers if c['state'] == 'running')
    stopped = sum(1 for c in containers if c['state'] != 'running')
    return {
        'containers': containers,
        'total': len(containers),
        'running': running,
        'stopped': stopped,
    }


@router.get("/{container_id}")
def get_container(container_id: str):
    container = ContainerManager.get_container(container_id)
    if not container:
        raise HTTPException(status_code=404, detail="Container not found")
    return container


@router.post("/{container_id}/start")
def start_container(container_id: str):
    success = ContainerManager.start_container(container_id)
    if not success:
        raise HTTPException(status_code=404, detail="Container not found")
    return {"success": True, "message": "Container started"}


@router.post("/{container_id}/stop")
def stop_container(container_id: str):
    success = ContainerManager.stop_container(container_id)
    if not success:
        raise HTTPException(status_code=404, detail="Container not found")
    return {"success": True, "message": "Container stopped"}


@router.post("/{container_id}/restart")
def restart_container(container_id: str):
    success = ContainerManager.restart_container(container_id)
    if not success:
        raise HTTPException(status_code=404, detail="Container not found")
    return {"success": True, "message": "Container restarted"}


@router.delete("/{container_id}")
def remove_container(container_id: str, force: bool = False):
    success = ContainerManager.remove_container(container_id, force=force)
    if not success:
        raise HTTPException(status_code=404, detail="Container not found")
    return {"success": True, "message": "Container removed"}


@router.get("/{container_id}/logs")
def get_container_logs(container_id: str, tail: int = 100):
    logs = ContainerManager.get_logs(container_id, tail=tail)
    return {"container_id": container_id, "logs": logs}


@router.get("/{container_id}/stats")
def get_container_stats(container_id: str):
    stats = ContainerManager.get_stats(container_id)
    if not stats:
        raise HTTPException(status_code=404, detail="Container not found")
    return stats
