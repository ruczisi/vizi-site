interface ImageProps {
  src: string
  alt: string
}

export default function ImageComponent({ src, alt }: ImageProps) {
  return <img src={src} alt={alt} className="vizi-image" />
}
