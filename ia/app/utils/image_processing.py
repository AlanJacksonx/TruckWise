import cv2
import numpy as np
from fastapi import UploadFile

async def read_imagefile(file: UploadFile) -> np.ndarray:
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return img

def is_infrared(image: np.ndarray) -> bool:
    if len(image.shape) < 3:
        return True
    
    b, g, r = cv2.split(image)
    diff_rg = cv2.absdiff(r, g)
    diff_gb = cv2.absdiff(g, b)
    
    if np.mean(diff_rg) < 5 and np.mean(diff_gb) < 5:
        return True
    return False

def preprocess_image(image: np.ndarray):
    resized = cv2.resize(image, (640, 640))
    return resized
