export default function PostSkeletons({ count = 5 }) {
  return (
    <ul className="list" aria-busy="true" aria-label="Loading posts">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="post-card skeleton">
          <span className="post-badge shimmer" />
          <span className="post-content">
            <span className="line w60 shimmer" />
            <span className="line shimmer" />
            <span className="line w80 shimmer" />
          </span>
        </li>
      ))}
    </ul>
  );
}
