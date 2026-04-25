import { AppButton } from "@/components/AppButton";
import { ScreenLayout } from "@/components/ScreenLayout";
import { RootStackParamList } from "@/types/navigation";
import { theme } from "@/utils/theme";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

type Props = NativeStackScreenProps<RootStackParamList, "PlantDetection">;
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const PLANT_API_KEY = "2b10duCRiLtlR1CGiOhTrodKUu";
const IMGBB_API_KEY = "0bddf5f28609d5cd435b4be7cfdb4492";
const PLANT_API_BASE_URL = "https://my-api.plantnet.org/v2/identify/all";
const GEMINI_API_KEY = "AIzaSyC4qQ0KDinJS82gQs-_PFqFv0bcOCJfRxg";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent";
const MAX_GUIDANCE_CHARS = 1200;

type DetectionResult = {
  diseaseName: string;
  confidencePercent: number;
  isFallback?: boolean;
};

export function PlantDetectionScreen({}: Props) {
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [detectionResult, setDetectionResult] =
    useState<DetectionResult | null>(null);
  const [geminiAdvice, setGeminiAdvice] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [generatingAdvice, setGeneratingAdvice] = useState(false);

  const setImageFromAsset = (asset: ImagePicker.ImagePickerAsset) => {
    if (asset.fileSize && asset.fileSize > MAX_IMAGE_SIZE_BYTES) {
      setSelectedImageUri(null);
      setError("Image is too large. Please select an image smaller than 5MB.");
      return;
    }

    setError("");
    setDetectionResult(null);
    setGeminiAdvice(null);
    setSelectedImageUri(asset.uri);
  };

  const handlePickImage = async () => {
    setError("");
    setDetectionResult(null);

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError("Media library permission is required to pick an image.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    });

    if (result.canceled || result.assets.length === 0) {
      return;
    }

    setImageFromAsset(result.assets[0]);
  };

  const handleTakePhoto = async () => {
    setError("");
    setDetectionResult(null);

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setError("Camera permission is required to take a photo.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.8,
    });

    if (result.canceled || result.assets.length === 0) {
      return;
    }

    setImageFromAsset(result.assets[0]);
  };

  const parseConfidencePercent = (value: unknown) => {
    if (typeof value !== "number" || Number.isNaN(value)) return 0;
    if (value <= 1) return Math.round(value * 100);
    return Math.round(value);
  };

  const getFallbackResult = (): DetectionResult => ({
    diseaseName: "Detection unavailable",
    confidencePercent: 0,
    isFallback: true,
  });

  const limitResponseLength = (text: string) => {
    if (text.length <= MAX_GUIDANCE_CHARS) return text;
    return `${text.slice(0, MAX_GUIDANCE_CHARS).trim()}...`;
  };

  const fetchGeminiAdvice = async (diseaseName: string) => {
    if (!GEMINI_API_KEY || GEMINI_API_KEY.trim().length < 10) {
      setGeminiAdvice(
        "Gemini key not configured. Add GEMINI_API_KEY to get prevention and treatment guidance.",
      );
      return;
    }

    setGeneratingAdvice(true);
    try {
      const prompt = `Explain the plant disease ${diseaseName}, including causes, prevention, and treatment in simple language for farmers. Keep it concise and practical.`;
      const response = await fetch(
        `${GEMINI_API_URL}?key=${encodeURIComponent(GEMINI_API_KEY)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }],
              },
            ],
          }),
        },
      );

      const json = await response.json();
      if (!response.ok) {
        throw new Error("Gemini API request failed.");
      }

      const text =
        json?.candidates?.[0]?.content?.parts?.[0]?.text ??
        "No explanation received from Gemini.";
      setGeminiAdvice(limitResponseLength(String(text)));
    } catch {
      setGeminiAdvice(
        "Could not fetch treatment guidance now. Please try again in a moment.",
      );
    } finally {
      setGeneratingAdvice(false);
    }
  };

  const uploadToImgBb = async (imageUri: string) => {
    const formData = new FormData();
    formData.append("image", {
      uri: imageUri,
      name: `plant-${Date.now()}.jpg`,
      type: "image/jpeg",
    } as unknown as Blob);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(IMGBB_API_KEY)}`,
      {
        method: "POST",
        body: formData,
      },
    );

    const result = await response.json();
    if (!response.ok || !result?.success || !result?.data?.url) {
      throw new Error("Image upload failed on ImgBB.");
    }

    return String(result.data.url);
  };

  const parsePlantResponse = (plantResult: any): DetectionResult => {
    const firstResult = Array.isArray(plantResult?.results)
      ? plantResult.results[0]
      : null;
    const diseaseName =
      firstResult?.species?.scientificNameWithoutAuthor ??
      firstResult?.species?.scientificName ??
      "Unknown disease";
    const confidence =
      firstResult?.score ?? plantResult?.confidence ?? plantResult?.score ?? 0;

    return {
      diseaseName: String(diseaseName),
      confidencePercent: parseConfidencePercent(confidence),
    };
  };

  const detectWithImageUrl = async (imageUrl: string) => {
    const formData = new FormData();
    formData.append("images", imageUrl);
    formData.append("organs", "leaf");
    const response = await fetch(
      `${PLANT_API_BASE_URL}?api-key=${encodeURIComponent(PLANT_API_KEY)}`,
      {
        method: "POST",
        body: formData,
      },
    );
    const json = await response.json();
    if (!response.ok || !json) {
      throw new Error("Plant API URL detection failed.");
    }
    return parsePlantResponse(json);
  };

  const detectWithImageFile = async (imageUri: string) => {
    const formData = new FormData();
    formData.append("images", {
      uri: imageUri,
      name: `plant-${Date.now()}.jpg`,
      type: "image/jpeg",
    } as unknown as Blob);
    formData.append("organs", "leaf");
    const response = await fetch(
      `${PLANT_API_BASE_URL}?api-key=${encodeURIComponent(PLANT_API_KEY)}`,
      {
        method: "POST",
        body: formData,
      },
    );
    const json = await response.json();
    if (!response.ok || !json) {
      throw new Error("Plant API file detection failed.");
    }
    return parsePlantResponse(json);
  };

  const handleUpload = async () => {
    if (!selectedImageUri) {
      setError("Please pick an image first.");
      return;
    }

    if (!PLANT_API_KEY || !IMGBB_API_KEY) {
      setError("Plant API key or ImgBB API key is missing.");
      return;
    }

    setError("");
    setUploading(true);
    setDetectionResult(null);
    setGeminiAdvice(null);

    try {
      const imageUrl = await uploadToImgBb(selectedImageUri);
      try {
        const urlResult = await detectWithImageUrl(imageUrl);
        setDetectionResult(urlResult);
        await fetchGeminiAdvice(urlResult.diseaseName);
      } catch {
        // If URL mode is not supported by the API, fallback to direct file mode.
        const fileResult = await detectWithImageFile(selectedImageUri);
        setDetectionResult(fileResult);
        await fetchGeminiAdvice(fileResult.diseaseName);
      }
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Plant detection failed.";
      setError(`${message} Showing fallback result.`);
      setDetectionResult(getFallbackResult());
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScreenLayout
      title="Plant Detection"
      subtitle="Pick or capture an image and run detection"
    >
      <AppButton
        label="Pick Image"
        onPress={handlePickImage}
        disabled={uploading}
      />
      <AppButton
        label="Take Photo"
        onPress={handleTakePhoto}
        disabled={uploading}
      />
      <AppButton
        label="Detect Disease"
        onPress={handleUpload}
        loading={uploading || generatingAdvice}
        disabled={!selectedImageUri || generatingAdvice}
      />

      {selectedImageUri ? (
        <View style={styles.previewContainer}>
          <Text style={styles.sectionTitle}>Image Preview</Text>
          <Image
            source={{ uri: selectedImageUri }}
            style={styles.previewImage}
          />
        </View>
      ) : null}

      {detectionResult ? (
        <View style={styles.resultContainer}>
          <Text style={styles.sectionTitle}>Detection Result</Text>
          <Text style={styles.resultText}>
            Disease: {detectionResult.diseaseName}
          </Text>
          <Text style={styles.resultText}>
            Confidence: {detectionResult.confidencePercent}%
          </Text>
          {detectionResult.isFallback ? (
            <Text style={styles.fallbackText}>Fallback result</Text>
          ) : null}
        </View>
      ) : null}

      {generatingAdvice ? (
        <Text style={styles.infoText}>Generating farmer-friendly guidance...</Text>
      ) : null}

      {geminiAdvice ? (
        <View style={styles.resultContainer}>
          <Text style={styles.sectionTitle}>Guidance for Farmers</Text>
          <Text style={styles.guidanceText}>{geminiAdvice}</Text>
        </View>
      ) : null}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  previewContainer: {
    gap: theme.spacing.sm,
  },
  resultContainer: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontWeight: "600",
  },
  previewImage: {
    width: "100%",
    height: 260,
    borderRadius: theme.radius.md,
    backgroundColor: "#E5E7EB",
  },
  resultText: {
    color: theme.colors.text,
    fontWeight: "500",
  },
  fallbackText: {
    color: theme.colors.textMuted,
    fontStyle: "italic",
  },
  infoText: {
    color: theme.colors.textMuted,
    fontWeight: "500",
  },
  guidanceText: {
    color: theme.colors.text,
    lineHeight: 21,
  },
  errorText: {
    color: theme.colors.error,
    fontWeight: "500",
  },
});
