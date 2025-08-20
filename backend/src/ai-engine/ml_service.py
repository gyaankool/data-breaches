#!/usr/bin/env python3
"""
Healthcare Cybersecurity AI Engine
Machine Learning Service for Threat Detection
"""

import json
import sys
import time
import logging
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional
import pickle
import os
from pathlib import Path

# ML Libraries
try:
    from sklearn.ensemble import IsolationForest, RandomForestClassifier
    from sklearn.preprocessing import StandardScaler
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import accuracy_score, classification_report
    import joblib
except ImportError as e:
    print(f"Warning: Some ML libraries not available: {e}")

# Deep Learning Libraries
try:
    import tensorflow as tf
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import LSTM, Dense, Dropout
    from tensorflow.keras.optimizers import Adam
except ImportError as e:
    print(f"Warning: TensorFlow not available: {e}")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/ml_service.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class HealthcareAIModel:
    """Base class for healthcare cybersecurity AI models"""
    
    def __init__(self, model_name: str, model_type: str):
        self.model_name = model_name
        self.model_type = model_type
        self.model = None
        self.scaler = StandardScaler()
        self.is_trained = False
        self.accuracy = 0.0
        self.last_trained = None
        self.model_path = f"models/{model_name}.pkl"
        self.scaler_path = f"models/{model_name}_scaler.pkl"
        
        # Create models directory if it doesn't exist
        os.makedirs("models", exist_ok=True)
        
    def preprocess_features(self, features: List[float]) -> np.ndarray:
        """Preprocess features for model input"""
        features_array = np.array(features).reshape(1, -1)
        if hasattr(self.scaler, 'mean_'):
            features_array = self.scaler.transform(features_array)
        return features_array
    
    def save_model(self):
        """Save the trained model and scaler"""
        try:
            if self.model is not None:
                joblib.dump(self.model, self.model_path)
            joblib.dump(self.scaler, self.scaler_path)
            logger.info(f"Model {self.model_name} saved successfully")
        except Exception as e:
            logger.error(f"Error saving model {self.model_name}: {e}")
    
    def load_model(self):
        """Load the trained model and scaler"""
        try:
            if os.path.exists(self.model_path):
                self.model = joblib.load(self.model_path)
            if os.path.exists(self.scaler_path):
                self.scaler = joblib.load(self.scaler_path)
            self.is_trained = True
            logger.info(f"Model {self.model_name} loaded successfully")
            return True
        except Exception as e:
            logger.error(f"Error loading model {self.model_name}: {e}")
            return False
    
    def predict(self, features: List[float]) -> Dict:
        """Make prediction on features"""
        if not self.is_trained or self.model is None:
            return {
                'prediction': 'unknown',
                'confidence': 0.0,
                'anomaly_score': 0.0
            }
        
        try:
            processed_features = self.preprocess_features(features)
            prediction = self.model.predict(processed_features)
            confidence = self.model.predict_proba(processed_features).max() if hasattr(self.model, 'predict_proba') else 0.5
            
            return {
                'prediction': prediction[0] if isinstance(prediction, np.ndarray) else prediction,
                'confidence': float(confidence),
                'anomaly_score': float(confidence)
            }
        except Exception as e:
            logger.error(f"Error making prediction with {self.model_name}: {e}")
            return {
                'prediction': 'unknown',
                'confidence': 0.0,
                'anomaly_score': 0.0
            }

class AnomalyDetectionModel(HealthcareAIModel):
    """Isolation Forest for anomaly detection"""
    
    def __init__(self):
        super().__init__("anomaly_detection", "isolation_forest")
        self.model = IsolationForest(
            contamination=0.1,
            random_state=42,
            n_estimators=100
        )
    
    def train(self, training_data: List[Dict]):
        """Train the anomaly detection model"""
        try:
            features_list = [item['features'] for item in training_data]
            X = np.array(features_list)
            
            # Fit scaler
            self.scaler.fit(X)
            X_scaled = self.scaler.transform(X)
            
            # Train model
            self.model.fit(X_scaled)
            self.is_trained = True
            self.last_trained = datetime.now()
            
            # Calculate accuracy (for isolation forest, we use contamination rate)
            predictions = self.model.predict(X_scaled)
            self.accuracy = 1.0 - (predictions == -1).mean()
            
            self.save_model()
            logger.info(f"Anomaly detection model trained with accuracy: {self.accuracy:.3f}")
            
        except Exception as e:
            logger.error(f"Error training anomaly detection model: {e}")
    
    def predict(self, features: List[float]) -> Dict:
        """Predict anomaly score"""
        if not self.is_trained or self.model is None:
            return {
                'prediction': 'normal',
                'confidence': 0.5,
                'anomaly_score': 0.0
            }
        
        try:
            processed_features = self.preprocess_features(features)
            prediction = self.model.predict(processed_features)[0]
            anomaly_score = self.model.decision_function(processed_features)[0]
            
            # Convert isolation forest output to our format
            if prediction == -1:  # Anomaly
                return {
                    'prediction': 'suspicious',
                    'confidence': min(abs(anomaly_score), 1.0),
                    'anomaly_score': min(abs(anomaly_score), 1.0)
                }
            else:  # Normal
                return {
                    'prediction': 'normal',
                    'confidence': max(1.0 - abs(anomaly_score), 0.5),
                    'anomaly_score': max(1.0 - abs(anomaly_score), 0.0)
                }
                
        except Exception as e:
            logger.error(f"Error in anomaly detection prediction: {e}")
            return {
                'prediction': 'normal',
                'confidence': 0.5,
                'anomaly_score': 0.0
            }

class RansomwareDetectionModel(HealthcareAIModel):
    """Random Forest for ransomware detection"""
    
    def __init__(self):
        super().__init__("ransomware_detection", "random_forest")
        self.model = RandomForestClassifier(
            n_estimators=100,
            random_state=42,
            class_weight='balanced'
        )
        self.classes = ['normal', 'suspicious', 'malicious']
    
    def train(self, training_data: List[Dict]):
        """Train the ransomware detection model"""
        try:
            features_list = [item['features'] for item in training_data]
            labels = [item['label'] for item in training_data]
            
            X = np.array(features_list)
            y = np.array(labels)
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42, stratify=y
            )
            
            # Fit scaler
            self.scaler.fit(X_train)
            X_train_scaled = self.scaler.transform(X_train)
            X_test_scaled = self.scaler.transform(X_test)
            
            # Train model
            self.model.fit(X_train_scaled, y_train)
            
            # Evaluate
            y_pred = self.model.predict(X_test_scaled)
            self.accuracy = accuracy_score(y_test, y_pred)
            
            self.is_trained = True
            self.last_trained = datetime.now()
            
            self.save_model()
            logger.info(f"Ransomware detection model trained with accuracy: {self.accuracy:.3f}")
            
        except Exception as e:
            logger.error(f"Error training ransomware detection model: {e}")
    
    def predict(self, features: List[float]) -> Dict:
        """Predict ransomware threat"""
        if not self.is_trained or self.model is None:
            return {
                'prediction': 'normal',
                'confidence': 0.5,
                'anomaly_score': 0.0
            }
        
        try:
            processed_features = self.preprocess_features(features)
            prediction = self.model.predict(processed_features)[0]
            probabilities = self.model.predict_proba(processed_features)[0]
            confidence = max(probabilities)
            
            # Map prediction to anomaly score
            if prediction == 'malicious':
                anomaly_score = confidence
            elif prediction == 'suspicious':
                anomaly_score = confidence * 0.7
            else:
                anomaly_score = 1.0 - confidence
            
            return {
                'prediction': prediction,
                'confidence': float(confidence),
                'anomaly_score': float(anomaly_score)
            }
            
        except Exception as e:
            logger.error(f"Error in ransomware detection prediction: {e}")
            return {
                'prediction': 'normal',
                'confidence': 0.5,
                'anomaly_score': 0.0
            }

class NetworkAnalysisModel(HealthcareAIModel):
    """LSTM for network traffic analysis"""
    
    def __init__(self):
        super().__init__("network_analysis", "lstm")
        self.sequence_length = 10
        self.model = None
        self.is_trained = False
    
    def build_lstm_model(self, input_shape: Tuple[int, int]):
        """Build LSTM model for network analysis"""
        try:
            model = Sequential([
                LSTM(64, return_sequences=True, input_shape=input_shape),
                Dropout(0.2),
                LSTM(32, return_sequences=False),
                Dropout(0.2),
                Dense(16, activation='relu'),
                Dense(3, activation='softmax')  # 3 classes: normal, suspicious, malicious
            ])
            
            model.compile(
                optimizer=Adam(learning_rate=0.001),
                loss='categorical_crossentropy',
                metrics=['accuracy']
            )
            
            return model
        except Exception as e:
            logger.error(f"Error building LSTM model: {e}")
            return None
    
    def prepare_sequences(self, features_list: List[List[float]]) -> Tuple[np.ndarray, np.ndarray]:
        """Prepare sequences for LSTM training"""
        sequences = []
        labels = []
        
        for i in range(len(features_list) - self.sequence_length):
            sequence = features_list[i:i + self.sequence_length]
            sequences.append(sequence)
            
            # Simple labeling based on feature patterns
            avg_features = np.mean(sequence, axis=0)
            if np.any(avg_features > 0.8):  # High anomaly indicators
                labels.append([0, 0, 1])  # malicious
            elif np.any(avg_features > 0.5):  # Medium anomaly indicators
                labels.append([0, 1, 0])  # suspicious
            else:
                labels.append([1, 0, 0])  # normal
        
        return np.array(sequences), np.array(labels)
    
    def train(self, training_data: List[Dict]):
        """Train the LSTM model"""
        try:
            features_list = [item['features'] for item in training_data]
            
            if len(features_list) < self.sequence_length + 1:
                logger.warning("Insufficient data for LSTM training")
                return
            
            # Prepare sequences
            X, y = self.prepare_sequences(features_list)
            
            if len(X) == 0:
                logger.warning("No valid sequences for LSTM training")
                return
            
            # Split data
            split_idx = int(0.8 * len(X))
            X_train, X_test = X[:split_idx], X[split_idx:]
            y_train, y_test = y[:split_idx], y[split_idx:]
            
            # Build and train model
            self.model = self.build_lstm_model((self.sequence_length, len(features_list[0])))
            
            if self.model is not None:
                history = self.model.fit(
                    X_train, y_train,
                    epochs=10,
                    batch_size=32,
                    validation_data=(X_test, y_test),
                    verbose=0
                )
                
                # Evaluate
                test_loss, test_accuracy = self.model.evaluate(X_test, y_test, verbose=0)
                self.accuracy = test_accuracy
                self.is_trained = True
                self.last_trained = datetime.now()
                
                # Save model
                self.model.save(f"models/{self.model_name}.h5")
                logger.info(f"Network analysis model trained with accuracy: {self.accuracy:.3f}")
            
        except Exception as e:
            logger.error(f"Error training network analysis model: {e}")
    
    def predict(self, features: List[float]) -> Dict:
        """Predict using LSTM model"""
        if not self.is_trained or self.model is None:
            return {
                'prediction': 'normal',
                'confidence': 0.5,
                'anomaly_score': 0.0
            }
        
        try:
            # For single prediction, we need to create a sequence
            # This is a simplified approach - in production, you'd maintain a sequence buffer
            features_array = np.array(features).reshape(1, -1)
            sequence = np.tile(features_array, (self.sequence_length, 1))
            sequence = sequence.reshape(1, self.sequence_length, -1)
            
            prediction = self.model.predict(sequence, verbose=0)
            predicted_class = np.argmax(prediction[0])
            confidence = np.max(prediction[0])
            
            class_names = ['normal', 'suspicious', 'malicious']
            prediction_name = class_names[predicted_class]
            
            # Calculate anomaly score
            if predicted_class == 2:  # malicious
                anomaly_score = confidence
            elif predicted_class == 1:  # suspicious
                anomaly_score = confidence * 0.7
            else:  # normal
                anomaly_score = 1.0 - confidence
            
            return {
                'prediction': prediction_name,
                'confidence': float(confidence),
                'anomaly_score': float(anomaly_score)
            }
            
        except Exception as e:
            logger.error(f"Error in network analysis prediction: {e}")
            return {
                'prediction': 'normal',
                'confidence': 0.5,
                'anomaly_score': 0.0
            }

class HealthcareAIService:
    """Main AI service for healthcare cybersecurity"""
    
    def __init__(self):
        self.models = {
            'anomaly_detection': AnomalyDetectionModel(),
            'ransomware_detection': RansomwareDetectionModel(),
            'network_analysis': NetworkAnalysisModel()
        }
        self.training_data = []
        self.is_ready = False
        
        # Load existing models
        self.load_models()
        
        # Initialize with some training data if models are not trained
        if not self.is_ready:
            self.initialize_with_sample_data()
    
    def load_models(self):
        """Load all trained models"""
        try:
            for model_name, model in self.models.items():
                if model.load_model():
                    logger.info(f"Loaded trained model: {model_name}")
            
            self.is_ready = True
            logger.info("All models loaded successfully")
            
        except Exception as e:
            logger.error(f"Error loading models: {e}")
    
    def initialize_with_sample_data(self):
        """Initialize models with sample data for development"""
        try:
            logger.info("Initializing models with sample data...")
            
            # Generate sample training data
            sample_data = []
            for i in range(1000):
                # Normal traffic features
                normal_features = [
                    np.random.normal(1000, 200),  # packet size
                    np.random.normal(50000, 10000),  # bytes transferred
                    np.random.randint(1, 10),  # packet count
                    np.random.randint(1024, 65535),  # source port
                    np.random.randint(80, 443),  # destination port
                    np.random.randint(0, 11),  # protocol
                    np.random.randint(0, 6),  # device type
                    np.random.randint(0, 9),  # department
                    np.random.randint(0, 24),  # hour
                    np.random.normal(0, 1),  # sin hour
                    np.random.normal(0, 1),  # cos hour
                    np.random.normal(10, 5),  # latency
                    np.random.normal(2, 1),  # jitter
                    np.random.normal(0.01, 0.005)  # packet loss
                ]
                
                # Add some anomalous data
                if i < 50:  # 5% anomalous
                    normal_features[1] *= 10  # Large data transfer
                    normal_features[2] *= 5   # Many packets
                    label = 'suspicious'
                elif i < 10:  # 1% malicious
                    normal_features[1] *= 100  # Very large transfer
                    normal_features[2] *= 20   # Very many packets
                    normal_features[4] = 4444  # Suspicious port
                    label = 'malicious'
                else:
                    label = 'normal'
                
                sample_data.append({
                    'features': normal_features,
                    'label': label,
                    'confidence': np.random.uniform(0.7, 1.0)
                })
            
            # Train models with sample data
            for model_name, model in self.models.items():
                model.train(sample_data)
            
            self.is_ready = True
            logger.info("Models initialized with sample data")
            
        except Exception as e:
            logger.error(f"Error initializing with sample data: {e}")
    
    def analyze_features(self, features: List[float]) -> Dict:
        """Analyze features using all models"""
        try:
            results = {}
            
            for model_name, model in self.models.items():
                prediction = model.predict(features)
                results[model_name] = prediction
            
            # Combine results (simple ensemble)
            predictions = [result['prediction'] for result in results.values()]
            confidences = [result['confidence'] for result in results.values()]
            anomaly_scores = [result['anomaly_score'] for result in results.values()]
            
            # Weighted ensemble
            weights = [0.4, 0.3, 0.3]  # anomaly, ransomware, network
            avg_confidence = np.average(confidences, weights=weights)
            avg_anomaly_score = np.average(anomaly_scores, weights=weights)
            
            # Determine final prediction
            malicious_count = predictions.count('malicious')
            suspicious_count = predictions.count('suspicious')
            
            if malicious_count >= 2:
                final_prediction = 'malicious'
            elif suspicious_count >= 2 or malicious_count >= 1:
                final_prediction = 'suspicious'
            else:
                final_prediction = 'normal'
            
            return {
                'prediction': final_prediction,
                'confidence': float(avg_confidence),
                'anomaly_score': float(avg_anomaly_score),
                'model_results': results
            }
            
        except Exception as e:
            logger.error(f"Error in feature analysis: {e}")
            return {
                'prediction': 'normal',
                'confidence': 0.5,
                'anomaly_score': 0.0,
                'model_results': {}
            }
    
    def retrain_models(self, training_data: List[Dict]):
        """Retrain all models with new data"""
        try:
            logger.info(f"Retraining models with {len(training_data)} samples...")
            
            for model_name, model in self.models.items():
                model.train(training_data)
            
            self.is_ready = True
            logger.info("Models retrained successfully")
            
        except Exception as e:
            logger.error(f"Error retraining models: {e}")
    
    def get_status(self) -> Dict:
        """Get service status"""
        status = {
            'is_ready': self.is_ready,
            'models': {}
        }
        
        for model_name, model in self.models.items():
            status['models'][model_name] = {
                'type': model.model_type,
                'is_trained': model.is_trained,
                'accuracy': model.accuracy,
                'last_trained': model.last_trained.isoformat() if model.last_trained else None
            }
        
        return status

def main():
    """Main function to run the ML service"""
    try:
        logger.info("Starting Healthcare Cybersecurity AI Service...")
        
        # Initialize AI service
        ai_service = HealthcareAIService()
        
        # Signal that service is ready
        print("ML Service Ready")
        sys.stdout.flush()
        
        # Main processing loop
        while True:
            try:
                # Read input from stdin
                line = input().strip()
                if not line:
                    continue
                
                # Parse JSON request
                request = json.loads(line)
                request_type = request.get('type')
                
                if request_type == 'analyze':
                    features = request.get('features', [])
                    result = ai_service.analyze_features(features)
                    
                    # Send result back
                    response = {
                        'type': 'analysis_result',
                        'result': result,
                        'timestamp': datetime.now().isoformat()
                    }
                    print(json.dumps(response))
                    sys.stdout.flush()
                
                elif request_type == 'retrain':
                    training_data = request.get('data', [])
                    ai_service.retrain_models(training_data)
                    
                    response = {
                        'type': 'retrain_result',
                        'status': 'success',
                        'timestamp': datetime.now().isoformat()
                    }
                    print(json.dumps(response))
                    sys.stdout.flush()
                
                elif request_type == 'status':
                    status = ai_service.get_status()
                    response = {
                        'type': 'status_result',
                        'status': status,
                        'timestamp': datetime.now().isoformat()
                    }
                    print(json.dumps(response))
                    sys.stdout.flush()
                
                else:
                    logger.warning(f"Unknown request type: {request_type}")
                
            except EOFError:
                break
            except Exception as e:
                logger.error(f"Error processing request: {e}")
                response = {
                    'type': 'error',
                    'error': str(e),
                    'timestamp': datetime.now().isoformat()
                }
                print(json.dumps(response))
                sys.stdout.flush()
    
    except KeyboardInterrupt:
        logger.info("AI Service stopped by user")
    except Exception as e:
        logger.error(f"Fatal error in AI service: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main() 