function formatDateTime(value) {
  if (!value || typeof value !== 'string') return '';
  return value.replace('T', ' ').slice(0, 16);
}

function mergePageRows(existingRows, nextRows, key) {
  const rowMap = new Map();
  (existingRows || []).forEach(item => {
    rowMap.set(item[key], item);
  });
  (nextRows || []).forEach(item => {
    rowMap.set(item[key], item);
  });

  return Array.from(rowMap.values());
}

function getPageMeta(payload) {
  const rows = payload && Array.isArray(payload.rows)
    ? payload.rows
    : payload && Array.isArray(payload.data)
      ? payload.data
      : [];
  const total = payload && typeof payload.total === 'number'
    ? payload.total
    : rows.length;

  return {
    rows,
    total,
    hasMore(pageSize, pageNum) {
      return pageNum * pageSize < total;
    }
  };
}

function normalizeNurseStatus(status) {
  if (status === 'ONLINE' || status === 'online' || status === 'active' || status === 0 || status === '0') {
    return 'online';
  }
  return 'offline';
}

function normalizePackageStatus(status) {
  if (status === 'ENABLED' || status === 'enabled' || status === 'active' || status === 0 || status === '0') {
    return 'active';
  }
  return 'inactive';
}

function buildNursePageQuery(pageNum, pageSize, statusFilter) {
  const query = { pageNum, pageSize };
  if (statusFilter === 'online') query.status = 'ONLINE';
  if (statusFilter === 'offline') query.status = 'OFFLINE';
  return query;
}

function buildOrderPageQuery(pageNum, pageSize, statusFilter) {
  const query = { pageNum, pageSize };
  if (statusFilter === 'pending') query.orderStatus = 'PENDING';
  if (statusFilter === 'confirmed') query.orderStatus = 'CONFIRMED';
  if (statusFilter === 'in-service') query.orderStatus = 'IN_SERVICE';
  if (statusFilter === 'completed') query.orderStatus = 'COMPLETED';
  if (statusFilter === 'cancelled') query.orderStatus = 'CANCELLED';
  return query;
}

function findNurseById(nurses, rawId) {
  return (nurses || []).find(item => String(item.id) === String(rawId));
}

function keepRawId(value) {
  return value === '' || value === null || value === undefined ? undefined : value;
}

function mapMobileNannyItem(item) {
  const photos = Array.isArray(item.nursePhotoUrl) ? item.nursePhotoUrl : [];
  return {
    id: String(item.nurseId || item.id || ''),
    name: item.nurseName || item.name || item.realName || '',
    avatar: photos[0] || item.avatar || '',
    photos,
    phone: item.nurseTel || item.phone || item.mobile || item.contactPhone || '',
    rating: Number(item.level) || Number(item.rating) || Number(item.avgRating) || Number(item.starLevel) || 5,
    status: normalizeNurseStatus(item.status),
    area: item.serviceArea || item.area || '全市',
    price: Number(item.price) || Number(item.servicePrice) || 0,
    category: item.category || 'gold',
    serviceMode: item.serviceMode || '',
    profile: item.nurseProfile || item.profile || '',
    useCount: Number(item.useCount) || 0
  };
}

function mapNannyPackageItem(item) {
  return {
    id: String(item.packageId || item.id || ''),
    name: item.packageName || item.name || '',
    price: Number(item.price) || Number(item.packagePrice) || 0,
    days: Number(item.serviceDays) || Number(item.days) || 0,
    description: item.serviceContent || item.description || '',
    status: normalizePackageStatus(item.status),
    sort: Number(item.sortOrder) || Number(item.sort) || 99
  };
}

function mapNannyReviewItem(item) {
  return {
    id: String(item.reviewId || item.id || ''),
    nickname: item.nickname || '匿名用户',
    avatar: item.avatar || '',
    rating: Number(item.rating) || 5,
    content: item.content || '',
    photos: Array.isArray(item.photos) ? item.photos : [],
    reply: item.reply || '',
    replyTime: formatDateTime(item.replyTime),
    createdAt: formatDateTime(item.createTime)
  };
}

module.exports = {
  formatDateTime,
  mergePageRows,
  getPageMeta,
  buildNursePageQuery,
  buildOrderPageQuery,
  findNurseById,
  keepRawId,
  mapMobileNannyItem,
  mapNannyPackageItem,
  mapNannyReviewItem,
  normalizeNurseStatus,
  normalizePackageStatus
};
