import numpy as np
from app.predictor import predictor_instance
from app.schemas.responses import CargoPredictionResponse

def analyze_cargo_image(image: np.ndarray) -> CargoPredictionResponse:
    prediction_result = predictor_instance.predict(image)
    
    response = CargoPredictionResponse.create_with_timestamp(
        has_cargo=prediction_result["has_cargo"],
        occupancy=prediction_result["occupancy"],
        confidence=prediction_result["confidence"]
    )
    
    return response
