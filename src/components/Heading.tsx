interface HeadingProps {
  text: string
  level?: 1 | 2 | 3
}

export default function Heading({ text, level = 2 }: HeadingProps) {
  const Tag = `h${level}` as const
  return <Tag className="vizi-heading">{text}</Tag>
}
