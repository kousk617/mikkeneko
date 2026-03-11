import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { db } from "../../firebase";

const formatDate = (isoString: string) => {
  const d = new Date(isoString);
  const y = d.getFullYear();
  const m = ("0" + (d.getMonth() + 1)).slice(-2);
  const day = ("0" + d.getDate()).slice(-2);
  return `${y}/${m}/${day}`;
};

export default function MapScreen() {
  const [cats, setCats] = useState<any[]>([]);
  const [selectedCat, setSelectedCat] = useState<any | null>(null);
  const [likedCatIds, setLikedCatIds] = useState<string[]>([]);

  const loadLikedCatIds = async () => {
    try {
      const stored = await AsyncStorage.getItem("likedCatIds");
      if (stored) {
        setLikedCatIds(JSON.parse(stored));
      }
    } catch (error) {
      console.log("likedCatIds の読み込み失敗", error);
    }
  };

  useEffect(() => {
    loadLikedCatIds();

    const q = query(collection(db, "cats"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: any[] = [];

      snapshot.forEach((docItem) => {
        list.push({
          id: docItem.id,
          ...docItem.data(),
        });
      });

      setCats(list);

      if (selectedCat) {
        const updatedSelectedCat = list.find((cat) => cat.id === selectedCat.id);
        if (updatedSelectedCat) {
          setSelectedCat(updatedSelectedCat);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const addPawLike = async (catId: string) => {
    if (likedCatIds.includes(catId)) {
      Alert.alert("いいね済み", "この猫にはすでにいいねしています。");
      return;
    }

    try {
      const catRef = doc(db, "cats", catId);
      await updateDoc(catRef, {
        pawLikes: increment(1),
      });

      const newLikedCatIds = [...likedCatIds, catId];
      setLikedCatIds(newLikedCatIds);
      await AsyncStorage.setItem("likedCatIds", JSON.stringify(newLikedCatIds));

      Alert.alert("ありがとう", "いいねしました。");
    } catch (error) {
      Alert.alert("エラー", "いいねの保存に失敗しました。");
      console.log(error);
    }
  };

  const isSelectedCatLiked =
    selectedCat ? likedCatIds.includes(selectedCat.id) : false;

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 35.6895,
          longitude: 139.6917,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
      >
        {cats.map((cat) => (
          <Marker
            key={cat.id}
            coordinate={{
              latitude: cat.latitude,
              longitude: cat.longitude,
            }}
            onPress={() => setSelectedCat(cat)}
          >
            <Text style={styles.catMarker}>🐱</Text>
          </Marker>
        ))}
      </MapView>

      {selectedCat && (
        <View style={styles.card}>
          <Image source={{ uri: selectedCat.image }} style={styles.image} />
          <Text style={styles.comment}>{selectedCat.comment}</Text>

          <Text style={styles.date}>
            投稿日 {formatDate(selectedCat.createdAt)}
          </Text>

          <Pressable
            style={[
              styles.likeButton,
              isSelectedCatLiked && styles.likeButtonDisabled,
            ]}
            onPress={() => addPawLike(selectedCat.id)}
          >
            <Text
              style={[
                styles.likeText,
                isSelectedCatLiked && styles.likeTextDisabled,
              ]}
            >
              {isSelectedCatLiked
                ? `🐾 いいね済み ${selectedCat.pawLikes ?? 0}`
                : `🐾 いいね ${selectedCat.pawLikes ?? 0}`}
            </Text>
          </Pressable>

          <Pressable
            style={styles.closeButton}
            onPress={() => setSelectedCat(null)}
          >
            <Text style={styles.closeText}>閉じる</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    flex: 1,
  },

  catMarker: {
    fontSize: 28,
  },

  card: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 24,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },

  image: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginBottom: 10,
    backgroundColor: "#eee",
  },

  comment: {
    fontSize: 15,
    marginBottom: 8,
    color: "#333",
  },

  date: {
    fontSize: 13,
    color: "#888",
    marginBottom: 12,
  },

  likeButton: {
    backgroundColor: "#ffe0b2",
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 10,
  },

  likeButtonDisabled: {
    backgroundColor: "#dddddd",
  },

  likeText: {
    textAlign: "center",
    fontWeight: "700",
    color: "#5d4037",
  },

  likeTextDisabled: {
    color: "#666666",
  },

  closeButton: {
    backgroundColor: "#eeeeee",
    paddingVertical: 10,
    borderRadius: 10,
  },

  closeText: {
    textAlign: "center",
    fontWeight: "700",
    color: "#444",
  },
});