import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  Platform,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Picker } from "@react-native-picker/picker";

// Type definitions
export type RootStackParamList = {
  Home: undefined;
  AddItem: {
    items: MenuItem[];
    setItems: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  };
};

export interface MenuItem {
  name: string;
  description: string;
  course: string;
  price: number;
  image?: string; // NEW FIELD for image URI
}

const Stack = createNativeStackNavigator<RootStackParamList>();

// -------------------- Home Screen --------------------
function HomeScreen({ navigation }: any) {
  const [items, setItems] = useState<MenuItem[]>([]);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Chef Christoffel's Menu</Text>
      <Text style={styles.subtitle}>Total Menu Items: {items.length}</Text>

      {items.length === 0 ? (
        <Text style={styles.emptyText}>No menu items yet. Add one!</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.cardImage} />
              ) : null}
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardText}>{item.description}</Text>
              <Text style={styles.cardText}>
                Course: {item.course} | Price: R{item.price.toFixed(2)}
              </Text>
            </View>
          )}
        />
      )}

      <TouchableOpacity
        style={styles.addButton}
        onPress={() =>
          navigation.navigate("AddItem", { items: items, setItems: setItems })
        }
      >
        <Text style={styles.addText}>Add New Dish</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// -------------------- Add Item Screen --------------------
function AddItemScreen({ navigation, route }: any) {
  const { items, setItems } = route.params;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [course, setCourse] = useState("Starter");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState<string | null>(null);

  // Image Picker Handler
  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permission Required", "Camera roll access is needed.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    if (!name || !description || !course || !price) {
      Alert.alert("Missing Details", "Please fill in all fields.");
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      Alert.alert("Invalid Price", "Price must be a number greater than 0.");
      return;
    }

    const newItem: MenuItem = { name, description, course, price: priceNum, image: image ?? undefined };
    setItems([...items, newItem]);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.formContainer}>
          <Text style={styles.formHeader}>Add a Menu Item</Text>

          <TextInput
            style={styles.input}
            placeholder="Dish Name"
            value={name}
            onChangeText={setName}
          />

          <TextInput
            style={styles.input}
            placeholder="Description"
            value={description}
            onChangeText={setDescription}
          />

          <View style={styles.pickerWrapper}>
            <Text style={styles.label}>Select Course</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={course}
                onValueChange={(val) => setCourse(val)}
                dropdownIconColor="#4b2e2b"
                style={styles.pickerStyle}
              >
                <Picker.Item label="Starter" value="Starter" />
                <Picker.Item label="Main" value="Main" />
                <Picker.Item label="Dessert" value="Dessert" />
              </Picker>
            </View>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Price (R)"
            value={price}
            keyboardType="numeric"
            onChangeText={setPrice}
          />

          {/* ---------- Image Picker Section ---------- */}
          <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
            <Text style={styles.imageButtonText}>
              {image ? "Change Image" : "Select Image"}
            </Text>
          </TouchableOpacity>

          {image && (
            <Image source={{ uri: image }} style={styles.previewImage} />
          )}
          {/* ------------------------------------------ */}

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Dish</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

// -------------------- App Container --------------------
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="AddItem" component={AddItemScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// -------------------- Styles --------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#64c5dfff",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#4b2e2b",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
    color: "#6d4c41",
  },
  emptyText: {
    textAlign: "center",
    color: "#8d6e63",
    fontStyle: "italic",
    marginTop: 40,
  },
  card: {
    backgroundColor: "#64c5dfff",
    padding: 15,
    borderRadius: 12,
    marginVertical: 8,
    elevation: 2,
  },
  cardImage: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4b2e2b",
  },
  cardText: {
    fontSize: 14,
    color: "#6d4c41",
  },
  addButton: {
    backgroundColor: "#ea4949ff",
    padding: 15,
    borderRadius: 25,
    marginTop: 20,
    alignItems: "center",
  },
  addText: {
    color: "#fff8e1",
    fontSize: 16,
    fontWeight: "bold",
  },
  formContainer: {
    backgroundColor: "#fff8e1",
    padding: 25,
    flexGrow: 1,
  },
  formHeader: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#4b2e2b",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#edf0f1ff",
    borderColor: "#8d6e63",
    borderWidth: 1,
    borderRadius: 10,
    height: 50,
    paddingHorizontal: 12,
    marginVertical: 8,
  },
  pickerWrapper: { marginVertical: 10 },
  label: { fontWeight: "bold", color: "#4b2e2b", marginBottom: 5 },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#8d6e63",
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  pickerStyle: {
    height: 50,
    width: "100%",
    color: "#4b2e2b",
  },
  imageButton: {
    backgroundColor: "#2c1f1bff",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  imageButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  previewImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginTop: 10,
  },
  saveButton: {
    backgroundColor: "#ea4949ff",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  cancelButton: { alignItems: "center", marginTop: 10 },
  cancelButtonText: { color: "#5d4037", fontWeight: "bold" },
});
