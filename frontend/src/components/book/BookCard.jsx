export default function BookCard({ book }) {
  return <div>{book?.title || 'Book Card'}</div>;
}
