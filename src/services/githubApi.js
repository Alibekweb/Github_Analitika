const BASE_URL = 'https://api.github.com';

/**
 * Formats a date string into "X marta oldin" or similar
 */
export const formatTimeAgo = (dateStr) => {
    if (!dateStr) return 'Noma\'lum';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000); // seconds

    if (diff < 60) return 'Hozirgina';
    if (diff < 3600) return `${Math.floor(diff / 60)} daqiqa oldin`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} soat oldin`;
    return date.toLocaleDateString();
};

// --- Caching System ---
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

const getCache = (key) => {
    try {
        const item = localStorage.getItem(`cache_${key}`);
        if (!item) return null;
        const parsed = JSON.parse(item);
        if (Date.now() - parsed.timestamp > CACHE_TTL) return null;
        return parsed.data;
    } catch { return null; }
};

const setCache = (key, data) => {
    try {
        localStorage.setItem(`cache_${key}`, JSON.stringify({
            data,
            timestamp: Date.now()
        }));
    } catch (e) { console.error('Cache write error', e); }
};

const getStale = (key) => {
    try {
        const item = localStorage.getItem(`cache_${key}`);
        return item ? JSON.parse(item).data : null;
    } catch { return null; }
};

/**
 * Strips '@' from username
 */
const sanitize = (username) => username?.startsWith('@') ? username.substring(1) : username;

/**
 * Fetches basic user profile information
 */
export const fetchUserProfile = async (username) => {
  const sanitized = sanitize(username);
  if (!sanitized) throw new Error('Username kiritilmagan');
  
  const cacheKey = `profile_${sanitized}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(`${BASE_URL}/users/${sanitized}`);
    if (!response.ok) {
        if (response.status === 403) return getStale(cacheKey) || { login: sanitized, name: sanitized, bio: 'Limit reached', avatar_url: '' };
        throw new Error('Foydalanuvchi topilmadi');
    }
    const data = await response.json();
    setCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    // Return a more complete object with a default avatar if first time or error
    return getStale(cacheKey) || { 
        login: sanitized, 
        name: sanitized, 
        avatar_url: `https://ui-avatars.com/api/?name=${sanitized}&background=10b981&color=fff`,
        bio: 'Hozirda ma\'lumot yuklanmadi'
    };
  }
};

/**
 * Fetches user repositories and calculates real stats
 */
export const fetchUserRepos = async (username) => {
  const sanitized = sanitize(username);
  if (!sanitized) return { repos: [], langData: [], totalStars: 0 };
  
  const cacheKey = `repos_${sanitized}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(`${BASE_URL}/users/${sanitized}/repos?per_page=100&sort=updated`);
    if (!response.ok) return getStale(cacheKey) || { repos: [], langData: [], totalStars: 0 };
    
    const repos = await response.json();
    if (!Array.isArray(repos)) return { repos: [], langData: [], totalStars: 0 };

    const languages = {};
    let totalStars = 0;
    repos.forEach(repo => {
      totalStars += repo.stargazers_count;
      if (repo.language) {
        languages[repo.language] = (languages[repo.language] || 0) + 1;
      }
    });

    const langData = Object.keys(languages).map(key => ({
      name: key,
      value: languages[key]
    })).sort((a, b) => b.value - a.value).slice(0, 8);

    const result = { repos, langData, totalStars };
    setCache(cacheKey, result);
    return result;
  } catch (error) {
    console.error('Error fetching user repos:', error);
    return getStale(cacheKey) || { repos: [], langData: [], totalStars: 0 };
  }
};

/**
 * Fetches real activity data and calculates velocity
 */
export const fetchUserActivity = async (username) => {
  const sanitized = sanitize(username);
  if (!sanitized) return { chartData: [], velocity: 0, heatmap: [] };
  
  const cacheKey = `activity_${sanitized}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(`${BASE_URL}/users/${sanitized}/events/public?per_page=100`);
    if (!response.ok) return getStale(cacheKey) || { chartData: [], velocity: 0, heatmap: [] };
    
    const events = await response.json();
    if (!Array.isArray(events)) return { chartData: [], velocity: 0, heatmap: [] };

    const activityMap = {};
    events.forEach(event => {
      const date = new Date(event.created_at).toLocaleDateString('en-US');
      activityMap[date] = (activityMap[date] || 0) + 1;
    });

    const recent = events.slice(0, 30).length;
    const older = events.slice(30, 60).length;
    const velocity = older > 0 ? ((recent - older) / older) * 100 : 0;

    const heatmap = [];
    const today = new Date();
    for (let i = 89; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toLocaleDateString('en-US');
        heatmap.push({
            date: dateStr,
            count: activityMap[dateStr] || 0
        });
    }

    const result = {
        chartData: Object.keys(activityMap).map(date => ({
            date,
            commits: activityMap[date]
        })).slice(0, 10).reverse(),
        velocity: Math.round(velocity),
        heatmap
    };
    setCache(cacheKey, result);
    return result;
  } catch (error) {
    console.error('Error fetching activity:', error);
    return getStale(cacheKey) || { chartData: [], velocity: 0, heatmap: [] };
  }
};

/**
 * Fetches raw events and extracts the latest meaningful action
 */
export const fetchUserEvents = async (username) => {
  const sanitized = sanitize(username);
  if (!sanitized) return { events: [], latestAction: "Noma'lum" };

  const cacheKey = `events_raw_${sanitized}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(`${BASE_URL}/users/${sanitized}/events/public?per_page=15`);
    if (!response.ok) return getStale(cacheKey) || { events: [], latestAction: "Limited" };
    
    const events = await response.json();
    let latestAction = "Hozirda harakat yo'q";
    if (events.length > 0) {
        const top = events[0];
        const type = top.type.replace('Event', '');
        const repo = top.repo.name.split('/')[1] || top.repo.name;
        
        switch(type) {
            case 'Push': latestAction = `${repo} ga commit qildi`; break;
            case 'Create': latestAction = `${repo} ni ochdi`; break;
            case 'Watch': latestAction = `${repo} ga yulduzcha qo'ydi`; break;
            case 'IssueComment': latestAction = `${repo} da izoh qoldirdi`; break;
            default: latestAction = `${repo} da harakat qildi`;
        }
    }

    const result = { events, latestAction };
    setCache(cacheKey, result);
    return result;
  } catch (error) {
    return getStale(cacheKey) || { events: [], latestAction: "Xatolik yuz berdi" };
  }
};

// --- Local Backend Bridge (Port 5000) ---
const LOCAL_API = 'http://localhost:5000/api';

export const fetchTests = async () => {
    try {
        const res = await fetch(`${LOCAL_API}/tests`);
        return await res.json();
    } catch (e) { return []; }
};

export const createTest = async (testData) => {
    try {
        const res = await fetch(`${LOCAL_API}/tests`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });
        return await res.json();
    } catch (e) { return { success: false }; }
};

export const submitResult = async (result) => {
    try {
        const res = await fetch(`${LOCAL_API}/results`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(result)
        });
        return await res.json();
    } catch (e) { return { success: false }; }
};

export const fetchAllResults = async () => {
    try {
        const res = await fetch(`${LOCAL_API}/results`);
        return await res.json();
    } catch (e) { return []; }
};

// --- Student Persistence ---
export const fetchStudents = async () => {
    try {
        const res = await fetch(`${LOCAL_API}/students`);
        return await res.json();
    } catch (e) { return []; }
};

export const saveStudent = async (username) => {
    try {
        const res = await fetch(`${LOCAL_API}/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username })
        });
        return await res.json();
    } catch (e) { return { success: false }; }
};

export const deleteStudent = async (username) => {
    try {
        const sanitized = sanitize(username);
        const res = await fetch(`${LOCAL_API}/students/${sanitized}`, {
            method: 'DELETE'
        });
        return await res.json();
    } catch (e) { return { success: false }; }
};

export const fetchLeaderboard = async () => {
    try {
        const res = await fetch(`${LOCAL_API}/leaderboard`);
        return await res.json();
    } catch (e) { return []; }
};

export const publishLeaderboard = async (stats) => {
    try {
        const res = await fetch(`${LOCAL_API}/leaderboard`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ stats })
        });
        return await res.json();
    } catch (e) { return { success: false }; }
};

// --- Server Health ---
export const fetchServerHealth = async () => {
    try {
        const res = await fetch(`${LOCAL_API}/health`);
        return await res.json();
    } catch (e) { return null; }
};

// --- Profile Intelligence Helpers ---

export const analyzeProfileHealth = (profile, repos) => {
    const checks = [
        { id: 'bio', pass: !!profile.bio, tip: "Profilga tarjimayi hol (Bio) qo'shing." },
        { id: 'avatar', pass: !profile.avatar_url.includes('identicons'), tip: "Haqiqiy rasm yoki professional avatar qo'shing." },
        { id: 'location', pass: !!profile.location, tip: "Yashash manzilingizni ko'rsatish professional ko'rinadi." },
        { id: 'pinned', pass: (repos.filter(r => r.stargazers_count > 0).length > 2), tip: "Eng yaxshi loyihalaringizni 'Pin' qiling." },
        { id: 'readme', pass: (repos.filter(r => r.has_pages || r.description).length / repos.length > 0.5), tip: "Repozitoriyalarga tavsif (description) yozing." }
    ];

    const passCount = checks.filter(c => c.pass).length;
    const score = Math.round((passCount / checks.length) * 100);

    return {
        score,
        issues: checks.filter(c => !c.pass).map(c => c.tip)
    };
};

export const calculateConsistency = (events) => {
    if (events.length < 5) return 0;
    
    // Sort events by date
    const dates = events.map(e => new Date(e.created_at).getTime()).sort((a,b) => b-a);
    let totalGap = 0;
    for (let i = 0; i < dates.length - 1; i++) {
        totalGap += (dates[i] - dates[i+1]);
    }
    
    const avgGapHours = (totalGap / (dates.length - 1)) / (1000 * 60 * 60);
    // Ideal gap is 24-48 hours. If avgGap < 48 hours, high score.
    return Math.max(0, Math.min(100, Math.round(100 - (avgGapHours / 2))));
};

export const extractTechFocus = (repos) => {
    const counts = {};
    repos.forEach(r => {
        if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
    });
    return Object.entries(counts)
        .sort((a,b) => b[1] - a[1])
        .slice(0, 3)
        .map(e => e[0]);
};
