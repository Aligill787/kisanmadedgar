import * as FileSystem from "expo-file-system/legacy";
import { documentDirectory } from "expo-file-system/legacy";
import { useEffect, useState } from "react";
import { Image, type ImageProps, Platform } from "react-native";

type CachedImageProps = Omit<ImageProps, "source"> & {
  source: { uri: string };
};

export default function CachedImage({ source, ...props }: CachedImageProps) {
  const [uri, setUri] = useState<string>(source.uri);

  useEffect(() => {
    let active = true;
    const remoteUri = source.uri;

    async function prepareImage() {
      if (!remoteUri || !remoteUri.startsWith("http")) {
        setUri(remoteUri);
        return;
      }

      if (Platform.OS === "web") {
        setUri(remoteUri);
        return;
      }

      try {
        const cacheDir = `${documentDirectory}image-cache/`;
        await FileSystem.makeDirectoryAsync(cacheDir, { intermediates: true });
        const cacheName = remoteUri.replace(/[^a-z0-9]/gi, "_").slice(0, 240);
        const cachedPath = `${cacheDir}${cacheName}.jpg`;
        const cachedInfo = await FileSystem.getInfoAsync(cachedPath);

        if (cachedInfo.exists) {
          if (active) setUri(cachedPath);
          return;
        }

        const result = await FileSystem.downloadAsync(remoteUri, cachedPath);
        if (active) setUri(result.uri);
      } catch {
        if (active) setUri(remoteUri);
      }
    }

    void prepareImage();
    return () => {
      active = false;
    };
  }, [source.uri]);

  return <Image source={{ uri }} {...props} />;
}
