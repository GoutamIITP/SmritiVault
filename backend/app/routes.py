from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import JSONResponse
from app.models import ItemLog, UpdateItem
from app.database import items_collection
from datetime import datetime
from zoneinfo import ZoneInfo
from bson import ObjectId
import base64
import io

router = APIRouter()


def get_ist_time():
    return datetime.now(ZoneInfo("Asia/Kolkata"))


def serialize_item(item: dict) -> dict:
    """Convert MongoDB document to JSON-serialisable dict."""
    item["_id"] = str(item["_id"])
    if isinstance(item.get("timestamp"), datetime):
        item["timestamp"] = item["timestamp"].isoformat()
    return item


# ── Health Check ──────────────────────────────────────────────────────────────
@router.get("/")
def read_root():
    return {"message": "SmritiVault API is running 🚀", "status": "online"}


# ── Log / Save a new item ─────────────────────────────────────────────────────
@router.post("/log_item")
def log_item(item: ItemLog):
    item_dict = item.model_dump()
    item_dict["timestamp"] = get_ist_time()

    result = items_collection.insert_one(item_dict)
    return {
        "message": f"✅ '{item.item_name}' saved successfully!",
        "id": str(result.inserted_id),
        "item_name": item.item_name,
        "location": item.location,
        "note": item.note,
        "timestamp": item_dict["timestamp"].isoformat(),
    }


# ── Search item by name (returns most recent match) ───────────────────────────
@router.get("/search_item/{item_name}")
def search_item(item_name: str):
    item = items_collection.find_one(
        {"item_name": {"$regex": item_name.strip(), "$options": "i"}},
        sort=[("timestamp", -1)],
    )
    if not item:
        raise HTTPException(
            status_code=404,
            detail=f"'{item_name}' not found. Try saving it first.",
        )
    return serialize_item(item)


# ── Update item location ──────────────────────────────────────────────────────
@router.put("/update_item/{item_name}")
def update_item(item_name: str, data: UpdateItem):
    query = {"item_name": {"$regex": f"^{item_name.strip()}$", "$options": "i"}}
    update_fields = {
        "location": data.location,
        "timestamp": get_ist_time(),
    }
    if data.note is not None:
        update_fields["note"] = data.note

    result = items_collection.find_one_and_update(
        query,
        {"$set": update_fields},
        sort=[("timestamp", -1)],
    )
    if not result:
        raise HTTPException(
            status_code=404,
            detail=f"'{item_name}' not found. Save it first.",
        )
    return {
        "message": f"✅ '{item_name}' updated to: {data.location}",
        "item_name": item_name,
        "location": data.location,
    }


# ── Delete item ───────────────────────────────────────────────────────────────
@router.delete("/delete_item/{item_name}")
def delete_item(item_name: str):
    result = items_collection.delete_one(
        {"item_name": {"$regex": f"^{item_name.strip()}$", "$options": "i"}}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail=f"'{item_name}' not found.")
    return {"message": f"🗑️ '{item_name}' deleted successfully."}


# ── Get all items (sorted by newest first) ────────────────────────────────────
@router.get("/all_items")
def get_all_items():
    items = list(items_collection.find().sort("timestamp", -1))
    return [serialize_item(item) for item in items]


# ── Get item history (all entries for same item name) ─────────────────────────
@router.get("/item_history/{item_name}")
def item_history(item_name: str):
    items = list(
        items_collection.find(
            {"item_name": {"$regex": f"^{item_name.strip()}$", "$options": "i"}}
        ).sort("timestamp", -1)
    )
    if not items:
        raise HTTPException(status_code=404, detail=f"No history for '{item_name}'.")
    return [serialize_item(i) for i in items]


# ── Upload image and save as base64 with an item ─────────────────────────────
@router.post("/upload_image")
async def upload_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are allowed.")
    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:  # 5MB limit
        raise HTTPException(status_code=413, detail="Image too large (max 5MB).")
    encoded = base64.b64encode(contents).decode("utf-8")
    return {
        "message": "Image uploaded successfully",
        "filename": file.filename,
        "content_type": file.content_type,
        "size_kb": round(len(contents) / 1024, 1),
        "base64": encoded,
    }


# ── AI Detect stub (Phase 3 — YOLO integration point) ────────────────────────
@router.post("/detect")
async def detect_objects(file: UploadFile = File(...)):
    """
    Phase 3 stub: returns mock detections.
    Replace the body below with real YOLO inference when ready.
    """
    contents = await file.read()
    # ── YOLO placeholder ──────────────────────────────────────────────────────
    # from ultralytics import YOLO
    # model = YOLO("yolov8n.pt")
    # results = model(contents)
    # items = [{"object": r.names[int(r.boxes.cls[0])],
    #           "confidence": float(r.boxes.conf[0])} for r in results]
    # ─────────────────────────────────────────────────────────────────────────
    mock_items = [
        {"object": "wallet",  "confidence": 0.93},
        {"object": "keys",    "confidence": 0.87},
        {"object": "phone",   "confidence": 0.81},
    ]
    return {
        "message": "Detection complete (Phase 3 mock)",
        "items": mock_items,
        "note": "Replace mock with real YOLO in Phase 3",
    }


# ── Stats endpoint ────────────────────────────────────────────────────────────
@router.get("/stats")
def get_stats():
    total = items_collection.count_documents({})
    manual = items_collection.count_documents({"log_type": "manual"})
    ai_detected = items_collection.count_documents({"log_type": "ai"})
    return {
        "total_items": total,
        "manual_logs": manual,
        "ai_logs": ai_detected,
    }
