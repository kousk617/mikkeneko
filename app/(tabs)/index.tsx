import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { addDoc, collection } from "firebase/firestore";
import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { db } from "../../firebase";

export default function HomeScreen() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [locationText, setLocationText] = useState("まだ位置情報は取得していません");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "カメラの許可が必要です",
        "猫の写真を撮るためにカメラを許可してください。"
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const getCurrentLocation = async () => {
    const permissionResult = await Location.requestForegroundPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "位置情報の許可が必要です",
        "位置情報を許可してください。"
      );
      return;
    }

    const location = await Location.getCurrentPositionAsync({});
    const lat = location.coords.latitude;
    const lng = location.coords.longitude;

    setLatitude(lat);
    setLongitude(lng);
    setLocationText(`緯度: ${lat.toFixed(6)} / 経度: ${lng.toFixed(6)}`);
  };

  const postCat = async () => {
    if (!selectedImage) {
      Alert.alert("写真がありません", "先に猫の写真を撮ってください。");
      return;
    }

    if (latitude === null || longitude === null) {
      Alert.alert("位置情報がありません", "先に位置情報を取得してください。");
      return;
    }

    try {
      await addDoc(collection(db, "cats"), {
        image: selectedImage,
        comment: comment || "コメントなし",
        latitude,
        longitude,
        pawLikes: 0,
        reported: false,
        createdAt: new Date().toISOString(),
      });

      Alert.alert("投稿完了", "猫情報を投稿しました。");

      setSelectedImage(null);
      setComment("");
      setLatitude(null);
      setLongitude(null);
      setLocationText("まだ位置情報は取得していません");
    } catch (error) {
      Alert.alert("投稿エラー", "Firebaseへの保存に失敗しました。");
      console.log(error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>MikkeNEKO</Text>
      <Text style={styles.subtitle}>
        猫を見つけて、撮って、地図で共有するアプリ
      </Text>

      <Pressable style={styles.mainButton} onPress={pickImage}>
        <Text style={styles.mainButtonText}>猫見っけ</Text>
      </Pressable>

      {selectedImage ? (
        <View style={styles.previewBox}>
          <Text style={styles.sectionTitle}>撮影した猫</Text>
          <Image source={{ uri: selectedImage }} style={styles.previewImage} />

          <Text style={styles.inputLabel}>一言コメント</Text>
          <TextInput
            style={styles.input}
            placeholder="例：公園のベンチの下でお昼寝してた"
            value={comment}
            onChangeText={setComment}
          />

          <Text style={styles.inputLabel}>位置情報</Text>
          <Text style={styles.locationText}>{locationText}</Text>

          <Pressable style={styles.locationButton} onPress={getCurrentLocation}>
            <Text style={styles.locationButtonText}>位置情報を取得する</Text>
          </Pressable>

          <Pressable style={styles.postButton} onPress={postCat}>
            <Text style={styles.postButtonText}>投稿する</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.helperText}>
          まずは「猫見っけ」を押して写真を撮ってください。
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingTop: 80,
    paddingBottom: 40,
    backgroundColor: "#fffaf7",
    minHeight: "100%",
  },

  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#222222",
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 16,
    color: "#666666",
    marginBottom: 24,
    lineHeight: 22,
  },

  mainButton: {
    backgroundColor: "#ff8a65",
    paddingVertical: 18,
    borderRadius: 16,
    marginBottom: 14,
  },

  mainButtonText: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
  },

  previewBox: {
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    color: "#222222",
  },

  previewImage: {
    width: "100%",
    height: 320,
    borderRadius: 18,
    backgroundColor: "#eeeeee",
    marginBottom: 16,
  },

  inputLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#333333",
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: "#dddddd",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },

  locationText: {
    fontSize: 14,
    color: "#555555",
    marginBottom: 12,
    lineHeight: 20,
  },

  locationButton: {
    backgroundColor: "#ffd54f",
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 16,
  },

  locationButtonText: {
    color: "#222222",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },

  postButton: {
    backgroundColor: "#222222",
    paddingVertical: 16,
    borderRadius: 14,
  },

  postButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },

  helperText: {
    fontSize: 15,
    color: "#777777",
    lineHeight: 22,
  },
});