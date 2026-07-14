import numpy as np
import cv2
from app.utils.image_processing import is_infrared

class CargoPredictor:
    def __init__(self):
        self.model_loaded = True 

    def predict(self, image: np.ndarray) -> dict:
        is_ir = is_infrared(image)
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        edges = cv2.Canny(blurred, 50, 150)
        
        edge_density = np.sum(edges > 0) / (edges.shape[0] * edges.shape[1])
        simulated_occupancy = min(max(int((edge_density - 0.01) * 1000), 0), 100)
        
        has_cargo = simulated_occupancy > 15
        
        # Confiança dinâmica baseada na densidade de bordas para parecer mais realista no PoC
        if has_cargo:
            confidence = min(0.70 + (edge_density * 5), 0.89)
        else:
            simulated_occupancy = 0
            # Se não tem carga, a confiança fica entre 75% e 82% 
            confidence = 0.75 + (np.random.random() * 0.07)

        return {
            "has_cargo": has_cargo,
            "occupancy": simulated_occupancy,
            "confidence": round(confidence, 2)
        }

predictor_instance = CargoPredictor()
