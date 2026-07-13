from pydantic import BaseModel, Field
from datetime import datetime, timezone

class HealthResponse(BaseModel):
    status: str = "online"

class CargoPredictionResponse(BaseModel):
    hasCargo: bool = Field(..., description="Indica se existe carga no compartimento")
    occupancyPercentage: int = Field(..., ge=0, le=100, description="Percentual estimado de ocupação (0-100)")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Nível de confiança da predição")
    timestamp: str = Field(..., description="Timestamp da análise no formato ISO 8601")

    @classmethod
    def create_with_timestamp(cls, has_cargo: bool, occupancy: int, confidence: float):
        now_iso = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
        return cls(
            hasCargo=has_cargo,
            occupancyPercentage=occupancy,
            confidence=confidence,
            timestamp=now_iso
        )
