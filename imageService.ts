import * as ImagePicker from 'expo-image-picker';

export interface ImagePickerOptions {
  allowsEditing?: boolean;
  aspect?: [number, number];
  quality?: number;
}

export const requestCameraPermissions = async (): Promise<boolean> => {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  return status === 'granted';
};

export const requestMediaLibraryPermissions = async (): Promise<boolean> => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return status === 'granted';
};

export const pickImageFromGallery = async (options: ImagePickerOptions = {}): Promise<string | null> => {
  const permissionGranted = await requestMediaLibraryPermissions();
  if (!permissionGranted) {
    throw new Error('Media library permission denied');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: options.allowsEditing ?? true,
    aspect: options.aspect ?? [4, 3],
    quality: options.quality ?? 0.8,
    base64: false,
  });

  if (result.canceled) {
    return null;
  }

  return result.assets[0].uri;
};

export const takePhotoWithCamera = async (options: ImagePickerOptions = {}): Promise<string | null> => {
  const permissionGranted = await requestCameraPermissions();
  if (!permissionGranted) {
    throw new Error('Camera permission denied');
  }

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: options.allowsEditing ?? true,
    aspect: options.aspect ?? [4, 3],
    quality: options.quality ?? 0.8,
    base64: false,
  });

  if (result.canceled) {
    return null;
  }

  return result.assets[0].uri;
};

export const showImagePickerOptions = async (options: ImagePickerOptions = {}): Promise<string | null> => {
  return new Promise((resolve) => {
    // We'll return a promise that resolves with the selected image URI
    // This will be handled by the UI component
    resolve(null);
  });
};
