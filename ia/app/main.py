from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.schemas.responses import HealthResponse, CargoPredictionResponse
from app.utils.image_processing import read_imagefile
from app.services.cargo_service import analyze_cargo_image
import uvicorn

app = FastAPI(
    title="Truck Wise AI - Cargo Monitoring",
    description="API de Visão Computacional para análise de carga de caminhões via imagens RGB/IR.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health", response_model=HealthResponse, tags=["System"])
async def health_check():
    return HealthResponse(status="online")

@app.post("/predict", response_model=CargoPredictionResponse, tags=["Inference"])
async def predict_cargo(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="O arquivo enviado não é uma imagem válida.")
    
    try:
        image = await read_imagefile(file)
        if image is None:
            raise ValueError("Não foi possível decodificar a imagem.")
            
        result = analyze_cargo_image(image)
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno ao processar a imagem: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
