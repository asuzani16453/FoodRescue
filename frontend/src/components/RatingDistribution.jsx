import './Reviews.css';

function RatingDistribution({ reviews }) {
  const stars = [5, 4, 3, 2, 1];

  return (
    <div className="rating-distribution">
      {stars.map(star => {
        const count = reviews.filter(review => review.rating === star).length;

        let percent = 0;
        if (reviews.length > 0) {
          percent = (count / reviews.length) * 100;
        }

        return (
          <div key={star} className="rating-row">
            <span>{star} ★</span>

            <div className="rating-bar">
              <div className="rating-bar-fill" style={{ width: `${percent}%` }}></div>
            </div>
            <span>{count}</span>
          </div>
        );
      })}
    </div>
  );
}
export default RatingDistribution;
