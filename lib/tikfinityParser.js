/**
 * Normalisasi payload event dari TikFinity Desktop WebSocket (ws://localhost:21213/)
 * maupun dari TikFinity Actions & Events Webhook (HTTP POST).
 */

const EVENT_ALIASES = {
  chat: 'chat',
  comment: 'chat',
  message: 'chat',
  gift: 'gift',
  like: 'like',
  likes: 'like',
  follow: 'follow',
  newfollow: 'follow',
  share: 'share',
  social: 'share',
  subscribe: 'follow',
  sub: 'follow',
  member: 'join',
  join: 'join',
  roomuser: 'stats',
  viewer: 'stats'
};

function sanitizeUser(data = {}) {
  const userId = String(data.userId || data.uid || data.uniqueId || data.username || 'anon-' + Math.random().toString(36).slice(2, 8));
  const uniqueId = String(data.uniqueId || data.username || data.nickname || 'pembeli');
  const nickname = String(data.nickname || data.displayName || uniqueId || 'Pembeli');
  const profilePictureUrl =
    typeof data.profilePictureUrl === 'string' && /^https?:\/\//i.test(data.profilePictureUrl)
      ? data.profilePictureUrl
      : typeof data.avatar === 'string' && /^https?:\/\//i.test(data.avatar)
        ? data.avatar
        : null;

  return {
    userId,
    uniqueId,
    nickname: nickname.slice(0, 28),
    profilePictureUrl
  };
}

function parseTikFinityPayload(raw, forcedEventType = null) {
  let payload = raw;
  if (typeof raw === 'string') {
    try {
      payload = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!payload || typeof payload !== 'object') return null;

  const rawEventName =
    forcedEventType ||
    payload.event ||
    payload.eventType ||
    payload.type ||
    payload.action ||
    (payload.giftName ? 'gift' : payload.comment ? 'chat' : payload.likeCount ? 'like' : null);

  if (!rawEventName) return null;

  const normalizedKey = String(rawEventName).toLowerCase().replace(/[^a-z]/g, '');
  let eventType = EVENT_ALIASES[normalizedKey] || null;

  const data =
    payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)
      ? payload.data
      : payload;

  // TikTok "social" events distinguish follow vs share via displayType
  if (normalizedKey === 'social') {
    const dt = String(data.displayType || data.label || '').toLowerCase();
    if (dt.includes('follow')) eventType = 'follow';
    else if (dt.includes('share')) eventType = 'share';
    else return null;
  }

  if (!eventType || eventType === 'stats') {
    if (eventType === 'stats') {
      const viewerCount = Number(data.viewerCount ?? data.viewers ?? 0);
      return Number.isFinite(viewerCount)
        ? { type: 'stats', viewerCount: Math.max(0, Math.round(viewerCount)), timestamp: Date.now() }
        : null;
    }
    return null;
  }

  const user = sanitizeUser(data);
  const timestamp = Date.now();

  if (eventType === 'chat') {
    const comment = String(data.comment ?? data.message ?? data.text ?? '').trim().slice(0, 140);
    if (!comment) return null;
    return {
      type: 'chat',
      user,
      comment,
      timestamp
    };
  }

  if (eventType === 'gift') {
    const giftName = String(data.giftName || data.gift || data.name || 'Gift').slice(0, 40);
    const giftId = data.giftId ?? null;
    const diamondCount = Math.max(1, Number(data.diamondCount ?? data.giftCost ?? data.coins ?? data.value ?? 1) || 1);
    const repeatCount = Math.max(1, Number(data.repeatCount ?? data.quantity ?? data.count ?? 1) || 1);
    const repeatEnd = data.repeatEnd !== undefined ? Boolean(data.repeatEnd) : true;
    const giftType = Number(data.giftType ?? 0);

    // For streakable gifts (giftType === 1), TikFinity sends intermediate frames before repeatEnd === true.
    // We still forward with repeatEnd so gameState can avoid double-counting streaks!
    return {
      type: 'gift',
      user,
      giftId,
      giftName,
      diamondCount,
      repeatCount,
      repeatEnd,
      giftType,
      totalCoins: diamondCount * repeatCount,
      giftPictureUrl:
        typeof data.giftPictureUrl === 'string' && /^https?:\/\//i.test(data.giftPictureUrl)
          ? data.giftPictureUrl
          : null,
      timestamp
    };
  }

  if (eventType === 'like') {
    const likeCount = Math.max(1, Math.min(100, Number(data.likeCount ?? data.count ?? data.likes ?? 1) || 1));
    const totalLikeCount = Number(data.totalLikeCount ?? 0) || null;
    return {
      type: 'like',
      user,
      likeCount,
      totalLikeCount,
      timestamp
    };
  }

  if (eventType === 'follow') {
    return { type: 'follow', user, timestamp };
  }

  if (eventType === 'share') {
    return { type: 'share', user, timestamp };
  }

  if (eventType === 'join') {
    return { type: 'join', user, timestamp };
  }

  return null;
}

module.exports = {
  parseTikFinityPayload
};
