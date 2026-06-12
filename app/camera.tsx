import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import Constants from 'expo-constants';
import { ActivityIndicator, Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const router = useRouter();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef<any>(null);

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.permissionButton}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (!cameraRef.current?.takePictureAsync) {
      Alert.alert('Error', 'Camera is not ready.');
      return;
    }

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7, base64: true });
      setPhotoUri(photo.uri ?? null);
      setPhotoBase64(photo.base64 ?? null);
      setCameraActive(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to take picture. Please try again.');
    }
  };

  const resetCamera = () => {
    setPhotoUri(null);
    setPhotoBase64(null);
    setCameraActive(true);
  };

  const analyzeDisease = async () => {
    if (!photoBase64) {
      Alert.alert('Analysis Error', 'No photo available. Please retake the picture.');
      return;
    }

    setLoading(true);

    try {
      const hostUri = Constants.expoConfig?.hostUri;
      const ip = hostUri ? hostUri.split(':')[0] : '192.168.100.40';
      const BACKEND_URL = `http://${ip}:3000/api/analyze`;

      const response = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: photoBase64 }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error || 'Failed to analyze disease');
      }

      const confidencePct = (result.confidence * 100).toFixed(1);
      const topLine = result.top_predictions?.length
        ? result.top_predictions
            .slice(0, 3)
            .map((p: { disease_name: string; confidence: number }) =>
              `${p.disease_name}: ${(p.confidence * 100).toFixed(1)}%`
            )
            .join('\n')
        : `${result.disease_name}: ${confidencePct}%`;

      if (result.disease_id === 'healthy') {
        Alert.alert('Analysis Result', `Your plant looks healthy!\n\n${topLine}`);
      } else {
        Alert.alert(
          'Analysis Result',
          `Detected: ${result.disease_name}\nConfidence: ${confidencePct}%\n\nTop matches:\n${topLine}`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'View Treatment',
              onPress: () => router.push(`/crop-doctor/cotton/${result.disease_id}`),
            },
          ]
        );
      }
      
    } catch (error: any) {
      const message = String(error?.message ?? 'Failed to perform analysis.');
      Alert.alert('Analysis Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {cameraActive ? (
        <CameraView style={styles.camera} facing="back" ref={cameraRef}>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
          </View>
        </CameraView>
      ) : (
        <View style={styles.previewContainer}>
          <Image source={{ uri: photoUri || undefined }} style={styles.previewImage} />
          <View style={styles.previewButtons}>
            <TouchableOpacity style={styles.retakeButton} onPress={resetCamera}>
              <Text style={styles.buttonText}>Retake</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.analyzeButton} onPress={analyzeDisease} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Analyze Disease</Text>}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', backgroundColor: 'black' },
  message: { textAlign: 'center', paddingBottom: 10, color: 'white' },
  permissionButton: { alignSelf: 'center', backgroundColor: '#1B5E20', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8 },
  camera: { flex: 1 },
  buttonContainer: { flex: 1, justifyContent: 'flex-end', marginBottom: 30 },
  captureButton: { alignSelf: 'center', marginBottom: 20 },
  captureButtonInner: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'white', borderWidth: 5, borderColor: '#ddd' },
  previewContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'black' },
  previewImage: { width: '100%', height: '80%', resizeMode: 'contain' },
  previewButtons: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginTop: 20 },
  retakeButton: { backgroundColor: '#888', paddingVertical: 12, paddingHorizontal: 25, borderRadius: 10 },
  analyzeButton: { backgroundColor: '#1B5E20', paddingVertical: 12, paddingHorizontal: 25, borderRadius: 10 },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});
