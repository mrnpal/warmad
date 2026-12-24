/**
 * Penyimpanan & logika game state Warung Madura 3D (persistent ke data/warung-state.json).
 */

const fs = require('fs');
const path = require('path');
const {
  MENU_ITEMS,
  RANDOM_LINES,
  findMenuItemByComment,
  getGiftTier,
  getLevelInfo,
  formatRupiah
} = require('./catalog');

const STATE_FILE = path.join(__dirname, '..', 'data', 'warung-state.json');

const LIKE_METER_MAX = 100;
const RUSH_DURATION_MS = 18000;

function createEmptyState() {
  return {
    omzet: 0,
    totalSales: 0,
    totalLikes: 0,
    totalFollows: 0,
    totalShares: 0,
    totalGifts: 0,
    totalCoins: 0,
    viewerCount: 0,
    likeMeter: 0,
    rushUntil: 0,
    buyers: {}, // userId -> { nickname, uniqueId, spent, visits, coins }
    menuStats: {}, // itemId -> count
    recentEvents: [],
    createdAt: Date.now()
  };
}

class GameState {
  constructor() {
    this.state = this.load();
    this.saveTimer = null;
    this.activeStreaks = new Map(); // `${userId}:${giftId||giftName}` -> lastRepeatCount
    this.shopOpen = true;
  }

  load() {
    try {
      if (fs.existsSync(STATE_FILE)) {
        const raw = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
        return { ...createEmptyState(), ...raw };
      }
    } catch (err) {
      console.warn('[State] Gagal membaca state lama, mulai baru:', err.message);
    }
    return createEmptyState();
  }

  scheduleSave() {
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      try {
        fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
        fs.writeFileSync(STATE_FILE, JSON.stringify(this.state, null, 2), 'utf8');
      } catch (err) {
        console.warn('[State] Gagal menyimpan state:', err.message);
      }
    }, 600);
  }

  reset() {
    this.state = createEmptyState();
    this.activeStreaks.clear();
    this.scheduleSave();
    return this.getSnapshot();
  }

  isRushActive() {
    return Date.now() < (this.state.rushUntil || 0);
  }

  getMultiplier() {
    return this.isRushActive() ? 2 : 1;
  }

  ensureBuyer(user) {
    const id = user.userId || user.uniqueId || 'anon';
    if (!this.state.buyers[id]) {
      this.state.buyers[id] = {
        userId: id,
        uniqueId: user.uniqueId,
        nickname: user.nickname,
        spent: 0,
        visits: 0,
        coins: 0,
        follower: false
      };
    } else {
      this.state.buyers[id].nickname = user.nickname || this.state.buyers[id].nickname;
      this.state.buyers[id].uniqueId = user.uniqueId || this.state.buyers[id].uniqueId;
    }
    return this.state.buyers[id];
  }

  addSale(itemId, qty, rpAmount, user, coins = 0) {
    const prevLevel = getLevelInfo(this.state.omzet).level;
    const multiplier = this.getMultiplier();
    const earned = Math.round(rpAmount * multiplier);

    this.state.omzet += earned;
    this.state.totalSales += qty;
    if (itemId) {
      this.state.menuStats[itemId] = (this.state.menuStats[itemId] || 0) + qty;
    }

    const buyer = this.ensureBuyer(user);
    buyer.spent += earned;
    buyer.visits += 1;
    if (coins > 0) buyer.coins += coins;

    // Trim buyers dictionary if huge
    const buyerIds = Object.keys(this.state.buyers);
    if (buyerIds.length > 500) {
      buyerIds
        .sort((a, b) => this.state.buyers[a].spent - this.state.buyers[b].spent)
        .slice(0, buyerIds.length - 400)
        .forEach((k) => delete this.state.buyers[k]);
    }

    const nextLevel = getLevelInfo(this.state.omzet).level;
    return {
      earned,
      multiplier,
      leveledUp: nextLevel > prevLevel,
      newLevel: nextLevel
    };
  }

  pushRecent(entry) {
    this.state.recentEvents.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...entry,
      timestamp: Date.now()
    });
    if (this.state.recentEvents.length > 18) {
      this.state.recentEvents.length = 18;
    }
  }

  processEvent(ev, source = 'tikfinity-ws') {
    const actions = [];
    if (!ev || !ev.type) return { actions, snapshot: this.getSnapshot() };

    if (ev.type === 'stats') {
      this.state.viewerCount = ev.viewerCount;
      this.scheduleSave();
      return { actions, snapshot: this.getSnapshot() };
    }

    if (ev.type === 'chat') {
      const comment = ev.comment.trim();
      const lower = comment.toLowerCase();

      if (lower.startsWith('!tanya')) {
        const reply = RANDOM_LINES.tanya[Math.floor(Math.random() * RANDOM_LINES.tanya.length)];
        actions.push({
          kind: 'reply',
          user: ev.user,
          comment,
          reply,
          source
        });
        this.pushRecent({ kind: 'reply', nickname: ev.user.nickname, text: comment, detail: reply });
      } else if (lower === '!buka') {
        this.shopOpen = true;
        actions.push({ kind: 'shop_status', open: true, user: ev.user, reply: RANDOM_LINES.buka, source });
      } else if (lower === '!tutup') {
        actions.push({ kind: 'reply', user: ev.user, comment, reply: 'Nggak bisa tutup bos, kecuali kiamat!', source });
      } else {
        const item = findMenuItemByComment(comment);
        const qty = lower.includes('borong') ? 3 : 1;
        const result = this.addSale(item.id, qty, item.price * qty, ev.user, 0);

        actions.push({
          kind: 'order',
          user: ev.user,
          comment,
          item,
          qty,
          earned: result.earned,
          multiplier: result.multiplier,
          vehicle: Boolean(item.vehicle),
          leveledUp: result.leveledUp,
          newLevel: result.newLevel,
          source
        });

        this.pushRecent({
          kind: 'order',
          nickname: ev.user.nickname,
          text: `${item.emoji} ${qty > 1 ? qty + 'x ' : ''}${item.name}`,
          detail: `+${formatRupiah(result.earned)}`
        });
      }
      this.scheduleSave();
    } else if (ev.type === 'like') {
      const addedLikes = ev.likeCount || 1;
      this.state.totalLikes += addedLikes;
      this.state.likeMeter += addedLikes;

      let rushTriggered = false;
      if (this.state.likeMeter >= LIKE_METER_MAX) {
        this.state.likeMeter = this.state.likeMeter % LIKE_METER_MAX;
        this.state.rushUntil = Math.max(Date.now(), this.state.rushUntil || 0) + RUSH_DURATION_MS;
        rushTriggered = true;
        this.pushRecent({
          kind: 'rush',
          nickname: ev.user.nickname,
          text: '🔥 JAM RAMAI 2x OMZET!',
          detail: '18 detik bonus'
        });
      }

      actions.push({
        kind: 'like',
        user: ev.user,
        likeCount: addedLikes,
        rushTriggered,
        rushUntil: this.state.rushUntil,
        source
      });
      this.scheduleSave();
    } else if (ev.type === 'follow') {
      this.state.totalFollows += 1;
      const buyer = this.ensureBuyer(ev.user);
      buyer.follower = true;
      const result = this.addSale('kopi', 1, 10000, ev.user, 0);

      actions.push({
        kind: 'follow',
        user: ev.user,
        earned: result.earned,
        leveledUp: result.leveledUp,
        newLevel: result.newLevel,
        source
      });

      this.pushRecent({
        kind: 'follow',
        nickname: ev.user.nickname,
        text: '⭐ Langganan Baru!',
        detail: `+${formatRupiah(result.earned)}`
      });
      this.scheduleSave();
    } else if (ev.type === 'share') {
      this.state.totalShares += 1;
      this.state.rushUntil = Math.max(Date.now(), this.state.rushUntil || 0) + 10000;
      const result = this.addSale('gorengan', 2, 7500, ev.user, 0);

      actions.push({
        kind: 'share',
        user: ev.user,
        earned: result.earned,
        rushUntil: this.state.rushUntil,
        leveledUp: result.leveledUp,
        newLevel: result.newLevel,
        source
      });

      this.pushRecent({
        kind: 'share',
        nickname: ev.user.nickname,
        text: '🛵 Sebarin Warung!',
        detail: `+${formatRupiah(result.earned)}`
      });
      this.scheduleSave();
    } else if (ev.type === 'gift') {
      const streakKey = `${ev.user.userId}:${ev.giftId || ev.giftName}`;
      const isStreakable = ev.giftType === 1;
      let deltaRepeat = ev.repeatCount || 1;

      if (isStreakable) {
        const prevCount = this.activeStreaks.get(streakKey) || 0;
        deltaRepeat = Math.max(0, (ev.repeatCount || 1) - prevCount);
        if (ev.repeatEnd) {
          this.activeStreaks.delete(streakKey);
        } else {
          this.activeStreaks.set(streakKey, ev.repeatCount || 1);
        }
        // Only celebrate when streak ends or deltaRepeat > 0
        if (deltaRepeat === 0 && !ev.repeatEnd) {
          return { actions, snapshot: this.getSnapshot() };
        }
        if (deltaRepeat === 0 && ev.repeatEnd) {
          return { actions, snapshot: this.getSnapshot() };
        }
      }

      const effectiveCoins = Math.max(1, ev.diamondCount * deltaRepeat);
      const tier = getGiftTier(ev.totalCoins || effectiveCoins);
      const scaledRp = Math.max(tier.rewardRp, effectiveCoins * 1500);

      this.state.totalGifts += deltaRepeat;
      this.state.totalCoins += effectiveCoins;

      const itemId = tier.tier === 'medium' ? 'bensin' : tier.tier === 'small' ? 'kopi' : 'gas';
      const result = this.addSale(itemId, tier.qty, scaledRp, ev.user, effectiveCoins);

      if (tier.tier === 'large' || tier.tier === 'mega') {
        this.state.rushUntil = Math.max(Date.now(), this.state.rushUntil || 0) + RUSH_DURATION_MS;
      }

      actions.push({
        kind: 'gift',
        user: ev.user,
        giftName: ev.giftName,
        giftPictureUrl: ev.giftPictureUrl,
        repeatCount: deltaRepeat,
        totalCoins: effectiveCoins,
        tier: tier.tier,
        tierLabel: tier.label,
        tierColor: tier.color,
        banner: tier.banner,
        earned: result.earned,
        multiplier: result.multiplier,
        vehicle: tier.tier === 'medium' || tier.tier === 'mega',
        leveledUp: result.leveledUp,
        newLevel: result.newLevel,
        rushUntil: this.state.rushUntil,
        source
      });

      this.pushRecent({
        kind: 'gift',
        nickname: ev.user.nickname,
        text: `🎁 ${ev.giftName} x${deltaRepeat} (${tier.label})`,
        detail: `+${formatRupiah(result.earned)}`,
        tier: tier.tier
      });
      this.scheduleSave();
    } else if (ev.type === 'join') {
      actions.push({ kind: 'join', user: ev.user, source });
    }

    return { actions, snapshot: this.getSnapshot() };
  }

  getTopBuyers(limit = 5) {
    return Object.values(this.state.buyers)
      .sort((a, b) => b.spent - a.spent)
      .slice(0, limit)
      .map((b, i) => ({
        rank: i + 1,
        nickname: b.nickname,
        spent: b.spent,
        visits: b.visits,
        coins: b.coins,
        follower: b.follower
      }));
  }

  getSnapshot() {
    const levelInfo = getLevelInfo(this.state.omzet);
    const rushActive = this.isRushActive();
    return {
      omzet: this.state.omzet,
      totalSales: this.state.totalSales,
      totalLikes: this.state.totalLikes,
      totalFollows: this.state.totalFollows,
      totalShares: this.state.totalShares,
      totalGifts: this.state.totalGifts,
      totalCoins: this.state.totalCoins,
      viewerCount: this.state.viewerCount,
      likeMeter: this.state.likeMeter,
      likeMeterMax: LIKE_METER_MAX,
      rushActive,
      rushUntil: this.state.rushUntil || 0,
      multiplier: rushActive ? 2 : 1,
      level: levelInfo,
      topBuyers: this.getTopBuyers(5),
      recentEvents: this.state.recentEvents.slice(0, 10),
      menuCount: MENU_ITEMS.length,
      shopOpen: this.shopOpen
    };
  }
}

module.exports = { GameState };
