from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from services.network_manager import NetworkManager


router = APIRouter(prefix="/api/networks", tags=["networks"])


class NetworkResponse(BaseModel):
    id: str
    id_full: str
    name: str
    driver: str
    scope: str
    subnet: str
    gateway: str
    containers: List[str]


class NetworkCreateRequest(BaseModel):
    name: str
    driver: str = "bridge"


@router.get("")
def list_networks():
    networks = NetworkManager.list_networks()
    return {"networks": networks, "total": len(networks)}


@router.get("/{network_id}")
def get_network(network_id: str):
    try:
        network = NetworkManager.get_network(network_id)
        return network
    except Exception:
        raise HTTPException(status_code=404, detail="Network not found")


@router.delete("/{network_id}")
def remove_network(network_id: str):
    success = NetworkManager.remove_network(network_id)
    if not success:
        raise HTTPException(status_code=404, detail="Network not found or in use")
    return {"success": True, "message": "Network removed"}


@router.post("")
def create_network(request: NetworkCreateRequest):
    try:
        network = NetworkManager.create_network(request.name, request.driver)
        return {"success": True, "network": network}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
