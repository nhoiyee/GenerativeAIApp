import React, { useState } from "react";
import { 
  View, Text, TextInput, Button, ScrollView, Image, StyleSheet, ActivityIndicator 
} from "react-native";
import { Video } from "expo-av";

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [loadingVideo, setLoadingVideo] = useState(false);

  // Replace with your computer LAN IP
  const BASE_URL = "http://192.168.1.6:5000";

  const generateImage = async () => {
    if (!prompt) return;
    setLoadingImage(true);
    setImageUrl(null);

    try {
      const res = await fetch(`${BASE_URL}/generate_image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (data.image_url) setImageUrl(data.image_url);
    } catch (error) {
      console.error("Image generation failed:", error);
    } finally {
      setLoadingImage(false);
    }
  };

  const generateVideo = async () => {
    if (!prompt) return;
    setLoadingVideo(true);
    setVideoUrl(null);

    try {
      const res = await fetch(`${BASE_URL}/generate_video`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (data.video_url) setVideoUrl(data.video_url);
    } catch (error) {
      console.error("Video generation failed:", error);
    } finally {
      setLoadingVideo(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🎨 My Generative AI App</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your prompt..."
        value={prompt}
        onChangeText={setPrompt}
      />

      <View style={styles.buttonRow}>
        <Button title="Generate Image" onPress={generateImage} />
        <Button title="Generate Video" onPress={generateVideo} />
      </View>

      {loadingImage && <ActivityIndicator size="large" color="#007AFF" />}
      {imageUrl && (
        <View style={styles.previewBox}>
          <Text style={styles.subtitle}>Generated Image:</Text>
          <Image source={{ uri: imageUrl }} style={styles.image} />
        </View>
      )}

      {loadingVideo && <ActivityIndicator size="large" color="#FF2D55" />}
      {videoUrl && (
        <View style={styles.previewBox}>
          <Text style={styles.subtitle}>Generated Video:</Text>
          <Video
            source={{ uri: videoUrl }}
            style={styles.video}
            useNativeControls
            resizeMode="contain"
            isLooping
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    alignItems: "center",
    backgroundColor: "#f9f9f9",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    width: "100%",
    padding: 10,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
  },
  previewBox: {
    width: "100%",
    marginTop: 20,
    alignItems: "center",
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  image: {
    width: 300,
    height: 300,
    borderRadius: 15,
    resizeMode: "contain",
  },
  video: {
    width: 300,
    height: 300,
    borderRadius: 15,
  },
});
