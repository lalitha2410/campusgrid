from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import numpy as np
from sklearn.ensemble import IsolationForest
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="CampusGrid ML Service", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

model_cache: dict = {}

class DetectRequest(BaseModel):
    building_id: int
    values: List[float]
    metric: str

class DetectResponse(BaseModel):
    is_anomaly: bool
    score: float
    message: str
    building_id: int
    metric: str

def get_or_train_model(key: str, values: List[float]) -> IsolationForest:
    if key not in model_cache or len(values) > 30:
        X = np.array(values).reshape(-1, 1)
        model = IsolationForest(contamination=0.05, random_state=42, n_estimators=100)
        model.fit(X)
        model_cache[key] = model
    return model_cache[key]

@app.post("/detect", response_model=DetectResponse)
async def detect_anomaly(req: DetectRequest):
    if len(req.values) < 5:
        return DetectResponse(is_anomaly=False, score=0.0,
            message="Not enough data", building_id=req.building_id, metric=req.metric)

    key = f"{req.building_id}_{req.metric}"
    model = get_or_train_model(key, req.values[:-1])
    latest = np.array([[req.values[-1]]])
    prediction = model.predict(latest)[0]
    score = float(model.score_samples(latest)[0])
    is_anomaly = prediction == -1

    if is_anomaly:
        mean_val = float(np.mean(req.values[:-1]))
        direction = "high" if req.values[-1] > mean_val else "low"
        message = (f"Unusual {req.metric} reading ({req.values[-1]:.2f}) — "
                   f"significantly {direction} compared to recent trend (avg: {mean_val:.2f})")
    else:
        message = f"{req.metric} within normal range"

    return DetectResponse(is_anomaly=is_anomaly, score=score,
        message=message, building_id=req.building_id, metric=req.metric)

@app.get("/health")
async def health():
    return {"status": "ok", "service": "campusgrid-ml", "models_cached": len(model_cache)}
