/**
 * Pagination helper — returns a Spring Boot Page-compatible JSON shape.
 *
 * @param {object}  prismaModel  - The Prisma model delegate (e.g. prisma.room)
 * @param {object}  where        - Prisma `where` filter clause
 * @param {object}  include      - Prisma `include` clause for relations
 * @param {number}  page         - Zero-indexed page number
 * @param {number}  size         - Items per page
 * @param {object}  orderBy      - Prisma `orderBy` clause
 * @param {Function} [mapFn]     - Optional transform function for each record
 * @returns {Promise<object>}    - Spring-style Page object
 */
async function paginate(prismaModel, { where = {}, include, page = 0, size = 10, orderBy = {}, mapFn }) {
  const [totalElements, records] = await Promise.all([
    prismaModel.count({ where }),
    prismaModel.findMany({
      where,
      include,
      skip: page * size,
      take: size,
      orderBy,
    }),
  ]);

  const content = mapFn ? records.map(mapFn) : records;
  const totalPages = Math.ceil(totalElements / size);

  return {
    content,
    totalElements,
    totalPages,
    size,
    number: page,
    first: page === 0,
    last: page >= totalPages - 1,
    empty: content.length === 0,
  };
}

module.exports = { paginate };
