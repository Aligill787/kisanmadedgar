import { Image, type ImageProps } from "expo-image";
import { useEffect, useState } from "react";

const DEFAULT_FALLBACK = require("../assets/images/icon.png");

type FallbackImageProps = Omit<ImageProps, "source"> & {
  source?: ImageProps["source"] | string;
};

export default function FallbackImage({
  source,
  ...props
}: FallbackImageProps) {
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    setUseFallback(false);
  }, [source]);

  const finalSource =
    !source || useFallback
      ? DEFAULT_FALLBACK
      : typeof source === "string"
      ? { uri: source }
      : source;

  return (
    <Image
      source={finalSource}
      onError={() => setUseFallback(true)}
      {...props}
    />
  );
}
