interface TextProps {
  text: string
}

export default function TextComponent({ text }: TextProps) {
  return <p dangerouslySetInnerHTML={{ __html: text }} className="vizi-text" />
}
