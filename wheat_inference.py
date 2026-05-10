#!/usr/bin/env python3
"""
Wheat Disease Detection Inference Script
Uses the real trained Keras model for authentic predictions
"""

import sys
import json
import os
import base64
import numpy as np
import cv2
import warnings
import io

warnings.filterwarnings('ignore')

# Model path
MODEL_PATH = r"c:\Users\hp\Downloads\wheat-disease-detection-main\wheat-disease-detection-main\wheatDiseaseModel.h5"

# Disease class mapping
DISEASE_CLASSES = {
    0: 'Wheat_crown_root_rot',
    1: 'Wheat_healthy',
    2: 'Wheat_Leaf_Rust',
    3: 'Wheat_Loose_Smut'
}

# Disease information
DISEASE_INFO = {
    'Wheat_healthy': {
        'en': {
            'diseaseOrCondition': 'Healthy crop - no visible disease',
            'severity': 'none',
            'visibleSymptoms': 'Plant appears healthy with normal leaf color and structure.',
            'farmerActions': [
                'Continue regular monitoring',
                'Maintain proper irrigation schedule',
                'Apply balanced fertilizer as per soil test recommendations'
            ],
            'preventiveNotes': 'Maintain good field sanitation and crop rotation practices.',
            'whenToConsultExpert': 'Regular scouting every 7-10 days is recommended.'
        },
        'ur': {
            'diseaseOrCondition': 'صحت مند فصل - کوئی بیماری نہیں',
            'severity': 'none',
            'visibleSymptoms': 'پودا صحت مند ہے، پتے عام رنگ اور ساخت میں ہیں۔',
            'farmerActions': [
                'باقاعدہ نگرانی جاری رکھیں',
                'آبپاشی کا مناسب نظام الاوقات برقرار رکھیں',
                'مٹی کی جانچ کی سفارشات کے مطابق متوازن کھاد لگائیں'
            ],
            'preventiveNotes': 'اچھی صفائی اور محصول کی گردش کی رویے برقرار رکھیں۔',
            'whenToConsultExpert': 'ہر 7-10 دن میں باقاعدہ نگرانی کی سفارش کی جاتی ہے۔'
        }
    },
    'Wheat_Leaf_Rust': {
        'en': {
            'diseaseOrCondition': 'Leaf Rust detected',
            'severity': 'moderate',
            'visibleSymptoms': 'Orange-brown pustules visible on wheat leaves, characteristic rust spores.',
            'farmerActions': [
                'Apply recommended fungicide (Propiconazole or Azoxystrobin) immediately',
                'Improve air circulation by avoiding excessive irrigation',
                'Remove infected leaves if disease is in early stages'
            ],
            'preventiveNotes': 'Grow rust-resistant wheat varieties. Avoid planting susceptible varieties near infected fields.',
            'whenToConsultExpert': 'Contact your Agricultural Extension Officer for resistant variety recommendations.'
        },
        'ur': {
            'diseaseOrCondition': 'پتے کا زنگ دریافت ہوا',
            'severity': 'moderate',
            'visibleSymptoms': 'گندم کے پتوں پر نارنجی-بھوری پستولز، زنگ کے بیجوں کی خصوصیات۔',
            'farmerActions': [
                'فوری طور پر سفارش کردہ فنگسائیڈ (Propiconazole یا Azoxystrobin) لگائیں',
                'بہت زیادہ آبپاشی سے بچیں',
                'اگر بیماری ابتدائی مرحلے میں ہے تو متاثرہ پتے ہٹائیں'
            ],
            'preventiveNotes': 'زنگ سے مزاحم گندم کی اقسام اگائیں۔ حساس اقسام کو متاثرہ کھیتوں کے قریب لگانے سے بچیں۔',
            'whenToConsultExpert': 'مزاحم اقسام کی سفارشات کے لیے اپنے زرعی توسیع افسر سے رابطہ کریں۔'
        }
    },
    'Wheat_Loose_Smut': {
        'en': {
            'diseaseOrCondition': 'Loose Smut detected',
            'severity': 'moderate',
            'visibleSymptoms': 'Black powdery spores replacing grain; heads appear malformed and black.',
            'farmerActions': [
                'Remove infected heads immediately to prevent spore spread',
                'Use certified disease-free seed for next planting season',
                'Avoid using seed from infected plants'
            ],
            'preventiveNotes': 'Use seed treatment with Carboxin or Thiram. Practice crop rotation. Rogue out infected plants.',
            'whenToConsultExpert': 'Consult seed certification authority for healthy seed sources.'
        },
        'ur': {
            'diseaseOrCondition': 'ڈھیلا سیاہ روغن دریافت ہوا',
            'severity': 'moderate',
            'visibleSymptoms': 'دانے کی جگہ کالے پاؤڈری بیجہ؛ سر خراب اور کالے ہو گئے ہیں۔',
            'farmerActions': [
                'بیماری کے پھیلاؤ سے بچنے کے لیے متاثرہ سر فوری ہٹائیں',
                'اگلے موسم میں بیماری سے پاک بیج استعمال کریں',
                'متاثرہ پودوں سے بیج استعمال کرنے سے بچیں'
            ],
            'preventiveNotes': 'Carboxin یا Thiram کے ساتھ بیج کا علاج کریں۔ محصول کی گردش کریں۔ متاثرہ پودے ہٹائیں۔',
            'whenToConsultExpert': 'صحت مند بیج کے ذرائع کے لیے بیج سرٹیفکیشن اتھارٹی سے رابطہ کریں۔'
        }
    },
    'Wheat_crown_root_rot': {
        'en': {
            'diseaseOrCondition': 'Crown Root Rot detected',
            'severity': 'severe',
            'visibleSymptoms': 'Brown discoloration at stem base; stunted growth; wilting even with adequate water.',
            'farmerActions': [
                'Improve soil drainage to prevent waterlogging',
                'Apply fungicide containing Mancozeb or Carbendazim to soil',
                'Consider replanting in well-drained area if severely affected'
            ],
            'preventiveNotes': 'Avoid waterlogging. Plant on raised beds in clay soils. Use crop rotation of 2-3 years.',
            'whenToConsultExpert': 'For severe cases, seek guidance from Plant Pathology lab or extension officer.'
        },
        'ur': {
            'diseaseOrCondition': 'تاج اور جڑ سڑن دریافت ہوا',
            'severity': 'severe',
            'visibleSymptoms': 'تنے کی بنیاد پر بھوری داغ؛ کمزور نمو؛ مناسب پانی ہونے کے باوجود مرجھانا۔',
            'farmerActions': [
                'زمین کی نکاسی بہتر بنائیں',
                'Mancozeb یا Carbendazim والا فنگسائیڈ مٹی میں لگائیں',
                'بہت متاثرہ ہو تو اچھی نکاسی والی جگہ پر دوبارہ لگائیں'
            ],
            'preventiveNotes': 'زمین میں پانی جمع ہونے سے بچیں۔ مٹی میں اونچی کیاریاں بنائیں۔ 2-3 سال کی محصول گردش کریں۔',
            'whenToConsultExpert': 'سنگین معاملات میں پلانٹ پیتھالوجی لیب یا توسیع افسر سے مدد لیں۔'
        }
    }
}

def load_model():
    """Load the Keras model"""
    try:
        import tensorflow as tf
        from tensorflow import keras
        print(f"Loading model from {MODEL_PATH}...", file=sys.stderr)
        model = keras.models.load_model(MODEL_PATH)
        print(f"Model loaded successfully", file=sys.stderr)
        return model
    except Exception as e:
        print(f"Error loading model: {e}", file=sys.stderr)
        sys.exit(1)

def preprocess_image(base64_image):
    """Convert base64 image to preprocessed array"""
    try:
        # Decode base64
        image_data = base64.b64decode(base64_image)
        nparr = np.frombuffer(image_data, np.uint8)
        
        # Decode image
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            raise ValueError("Failed to decode image")
        
        # Resize to 64x64 (model input size)
        img = cv2.resize(img, (64, 64))
        
        # Normalize
        img = img.astype('float32') / 255.0
        
        # Add batch dimension
        img = np.expand_dims(img, axis=0)
        
        return img
    except Exception as e:
        print(f"Error preprocessing image: {e}", file=sys.stderr)
        raise

def predict(model, image_array):
    """Run inference"""
    try:
        predictions = model.predict(image_array, verbose=0)
        class_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][class_idx]) * 100
        
        return class_idx, confidence
    except Exception as e:
        print(f"Error during prediction: {e}", file=sys.stderr)
        raise

def main():
    """Main inference function"""
    try:
        # Read input
        input_data = json.load(sys.stdin)
        base64_image = input_data.get('image')
        language = input_data.get('language', 'en')
        
        if not base64_image:
            raise ValueError("No image data provided")
        
        # Load model
        model = load_model()
        
        # Preprocess image
        print(f"Preprocessing image...", file=sys.stderr)
        image_array = preprocess_image(base64_image)
        
        # Run inference
        print(f"Running inference...", file=sys.stderr)
        class_idx, confidence = predict(model, image_array)
        
        # Get disease class
        disease_class = DISEASE_CLASSES.get(class_idx, 'Unknown')
        disease_info = DISEASE_INFO.get(disease_class, {}).get(language, DISEASE_INFO.get(disease_class, {}).get('en', {}))
        
        # Prepare result
        result = {
            'crop': 'Wheat',
            'diseaseOrCondition': disease_info.get('diseaseOrCondition', disease_class),
            'severity': disease_info.get('severity', 'unknown'),
            'visibleSymptoms': disease_info.get('visibleSymptoms', ''),
            'farmerActions': disease_info.get('farmerActions', []),
            'preventiveNotes': disease_info.get('preventiveNotes', ''),
            'whenToConsultExpert': disease_info.get('whenToConsultExpert', ''),
            'confidenceNote': f'Model confidence: {confidence:.1f}%. Real Keras CNN model prediction.',
            'modelClass': disease_class,
            'confidence': round(confidence, 2)
        }
        
        print(json.dumps(result))
        sys.stdout.flush()
        
    except Exception as e:
        error_result = {
            'error': str(e),
            'success': False
        }
        print(json.dumps(error_result))
        sys.stdout.flush()
        sys.exit(1)

if __name__ == '__main__':
    main()
