from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from services.image_manager import ImageManager


router = APIRouter(prefix="/api/images", tags=["images"])


class ImageResponse(BaseModel):
    id: str
    id_full: str
    tags: List[str]
    labels: dict
    created: str
    size: int
    virtual_size: int


class ImagePullRequest(BaseModel):
    name: str
    tag: str = "latest"


@router.get("")
def list_images():
    images = ImageManager.list_images()
    return {"images": images, "total": len(images)}


@router.get("/{image_id}")
def get_image(image_id: str):
    try:
        image = ImageManager.get_image(image_id)
        return image
    except Exception:
        raise HTTPException(status_code=404, detail="Image not found")


@router.delete("/{image_id}")
def remove_image(image_id: str, force: bool = False):
    success = ImageManager.remove_image(image_id, force=force)
    if not success:
        raise HTTPException(status_code=404, detail="Image not found or in use")
    return {"success": True, "message": "Image removed"}


@router.post("/pull")
def pull_image(request: ImagePullRequest):
    result = ImageManager.pull_image(request.name, request.tag)
    if not result.get('success'):
        raise HTTPException(status_code=400, detail=result.get('error', 'Failed to pull image'))
    return result
