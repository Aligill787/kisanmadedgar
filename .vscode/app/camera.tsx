import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Button, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const router = useRouter();
  const [photo, setPhoto] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(true);
  const cameraRef = useRef<any>(null);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <Button onPress={requestPermission} title="Grant Permission" />
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const data = await cameraRef.current.takePictureAsync({ quality: 0.7 });
        setPhoto(data.uri);
        setCameraActive(false);
      } catch (error) {
        Alert.alert("Error", "Failed to take picture.");
      }
    }
  };

  const resetCamera = () => {
    setPhoto(null);
    setCameraActive(true);
  };

  const analyzeDisease = () => {
    Alert.alert(
      "Analysis",
      "Disease detection model not yet installed.\n\nThis feature will be available soon.",
      [{ text: "OK", onPress: () => router.back() }]
    );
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
          <Image source={{ uri: photo || undefined }} style={styles.previewImage} />
          <View style={styles.previewButtons}>
            <TouchableOpacity style={styles.retakeButton} onPress={resetCamera}>
              <Text style={styles.buttonText}>Retake</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.analyzeButton} onPress={analyzeDisease}>
              <Text style={styles.buttonText}>Analyze Disease</Text>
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