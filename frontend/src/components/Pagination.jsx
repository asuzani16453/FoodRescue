
function Pagination({ pagination, onPageChange }) {
    const {
        page,
        totalPages,
        hasNextPage,
        hasPreviousPage
    } = pagination;

    if (totalPages <= 1) {
        return null;
    }

    return (
        <nav className="pagination" aria-label="Food package pages">
            <div className="pagination-buttons">
                <button
                    type="button"
                    disabled={!hasPreviousPage}
                    onClick={() => onPageChange(page - 1)}
                >
                    Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => (
                    <button
                        type="button"
                        key={index + 1}
                        className={page === index + 1 ? 'current-page' : ''}
                        aria-current={page === index + 1 ? 'page' : undefined}
                        onClick={() => onPageChange(index + 1)}
                    >
                        {index + 1}
                    </button>
                ))}

                <button
                    type="button"
                    disabled={!hasNextPage}
                    onClick={() => onPageChange(page + 1)}
                >
                    Next
                </button>
            </div>

            <p>Page {page} of {totalPages}</p>
        </nav>
    );
}

export default Pagination;
