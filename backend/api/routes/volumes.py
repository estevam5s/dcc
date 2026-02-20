from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from services.volume_manager import VolumeManager


router = APIRouter(prefix="/api/volumes", tags=["volumes"])


class VolumeResponse(BaseModel):
    name: str
    driver: str
    mountpoint: str
    scope: str
    created: str


class VolumeCreateRequest(BaseModel):
    name: str
    driver: str = "local"


@router.get("")
def list_volumes():
    volumes = VolumeManager.list_volumes()
    return {"volumes": volumes, "total": len(volumes)}


@router.get("/{name}")
def get_volume(name: str):
    try:
        volume = VolumeManager.get_volume(name)
        return volume
    except Exception:
        raise HTTPException(status_code=404, detail="Volume not found")


@router.delete("/{name}")
def remove_volume(name: str, force: bool = False):
    success = VolumeManager.remove_volume(name, force=force)
    if not success:
        raise HTTPException(status_code=404, detail="Volume not found or in use")
    return {"success": True, "message": "Volume removed"}


@router.post("")
def create_volume(request: VolumeCreateRequest):
    try:
        volume = VolumeManager.create_volume(request.name, request.driver)
        return {"success": True, "volume": volume}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
