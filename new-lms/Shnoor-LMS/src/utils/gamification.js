import api from '../config/axios';

export const RANKS = {
    NOVICE: { name: 'Novice', minXP: 0, color: 'text-slate-600', bg: 'bg-slate-100' },
    APPRENTICE: { name: 'Apprentice', minXP: 100, color: 'text-[#003B5C]', bg: 'bg-[#DBEAFE]' },
    SCHOLAR: { name: 'Scholar', minXP: 500, color: 'text-amber-700', bg: 'bg-amber-100' },
    MASTER: { name: 'Master', minXP: 1000, color: 'text-[#E8AA25]', bg: 'bg-[#FEF3C7]' }
};

export const getRank = (xp) => {
    if (xp >= 1000) return RANKS.MASTER;
    if (xp >= 500) return RANKS.SCHOLAR;
    if (xp >= 100) return RANKS.APPRENTICE;
    return RANKS.NOVICE;
};

export const getNextLevelProgress = (xp) => {
    let nextLevelXP = 100;
    if (xp >= 1000) return { progress: 100, nextLevelXP: 'Max' };
    if (xp >= 500) nextLevelXP = 1000;
    else if (xp >= 100) nextLevelXP = 500;

    const progress = Math.min(Math.round((xp / nextLevelXP) * 100), 100);
    return { progress, nextLevelXP };
};

export const awardXP = async (userId, amount, reason) => {
    // Note: userId arg is kept for compatibility but token handles identity on backend
    try {
        await api.post('/gamification/xp', { amount, reason });
        console.log(`Awarded ${amount} XP for ${reason}`);
        return true;
    } catch (error) {
        console.error("Error awarding XP:", error);
        return false;
    }
};

export const checkDailyStreak = async (userId) => {
    // TODO: Move streak logic to backend fully if needed. 
    // For now, returning 0 to prevent client-side firebase errors.
    return 0;
};
