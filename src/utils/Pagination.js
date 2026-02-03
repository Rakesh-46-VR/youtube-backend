function getPaginationParams(page, limit, maxLimit = 10) {
    const pageFromQuery = page || "0";
    const limitFromQuery = limit || "10";

    const _page = Math.max(Math.abs(parseInt(pageFromQuery)), 0);
    const _limit = Math.min(Math.abs(parseInt(limitFromQuery)), maxLimit);

    return { page: _page, limit: _limit };
}

export { getPaginationParams };
