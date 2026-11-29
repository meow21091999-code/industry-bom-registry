interface Props {
  num: string
  title: string
  note?: string
  id?: string
}

export default function SectionHead({ num, title, note, id }: Props) {
  return (
    <div className="sec-head" id={id}>
      <span className="sec-num">{num}</span>
      <h2 className="sec-title">{title}</h2>
      {note ? <span className="sec-note">{note}</span> : null}
    </div>
  )
}
