from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json
from contextlib import asynccontextmanager

from api.routes import containers, images, volumes, networks, stats
from core.security import verify_credentials
from websocket.manager import ws_manager
from services.docker_service import get_docker
from config.settings import get_settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    print(f"Starting {settings.app_name} v{settings.app_version}")
    print(f"Docker socket: {settings.docker_socket}")
    try:
        client = get_docker()
        client.ping()
        print("Docker daemon connected successfully")
    except Exception as e:
        print(f"Warning: Could not connect to Docker daemon: {e}")
    yield
    print("Shutting down Docker Control Center")


app = FastAPI(
    title="Docker Control Center API",
    description="API for managing Docker containers, images, volumes, and networks",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(containers.router)
app.include_router(images.router)
app.include_router(volumes.router)
app.include_router(networks.router)
app.include_router(stats.router)


@app.get("/")
def root():
    settings = get_settings()
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "status": "running",
    }


@app.get("/health")
def health_check():
    try:
        client = get_docker()
        client.ping()
        return {"status": "healthy", "docker": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "docker": "disconnected", "error": str(e)}


@app.websocket("/ws/logs/{container_id}")
async def websocket_logs(websocket: WebSocket, container_id: str):
    await ws_manager.connect(websocket, f"logs_{container_id}")
    try:
        client = get_docker()
        container = client.containers.get(container_id)
        
        logs_stream = container.logs(stream=True, follow=True, tail=50)
        
        for log_line in logs_stream:
            try:
                await ws_manager.send_message(
                    f"logs_{container_id}",
                    log_line.decode('utf-8', errors='ignore')
                )
            except Exception:
                break
    except Exception as e:
        await ws_manager.send_message(f"logs_{container_id}", f"Error: {str(e)}")
    finally:
        ws_manager.disconnect(websocket, f"logs_{container_id}")


@app.websocket("/ws/terminal/{container_id}")
async def websocket_terminal(websocket: WebSocket, container_id: str):
    await ws_manager.connect(websocket, f"term_{container_id}")
    client = get_docker()
    
    try:
        container = client.containers.get(container_id)
        
        exec_log = await websocket.receive_text()
        
        if exec_log:
            exec_cmd = json.loads(exec_log)
            cmd = exec_cmd.get('cmd', '/bin/sh')
            
            try:
                _, stream = container.exec_create(cmd, tty=True, stdin=True)
                
                async def stream_output():
                    for chunk in stream:
                        await ws_manager.send_message(f"term_{container_id}", chunk.decode('utf-8', errors='ignore'))
                
                stream_task = asyncio.create_task(stream_output())
                
                while True:
                    data = await websocket.receive_text()
                    if data:
                        stream.resize(h=24, w=80)
                        stream.send(data)
                        
            except Exception as e:
                await ws_manager.send_message(f"term_{container_id}", f"Error: {str(e)}")
    except Exception as e:
        await ws_manager.send_message(f"term_{container_id}", f"Connection error: {str(e)}")
    finally:
        ws_manager.disconnect(websocket, f"term_{container_id}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
