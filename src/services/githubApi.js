const BASE_URL = 'https://api.github.com';

/**
 * Strips '@' from username
 */
const sanitize = (username) => username?.startsWith('@') ? username.substring(1) : username;

/**
 * Fetches basic user profile information
 */
export const fetchUserProfile = async (username) => {
  const sanitized = sanitize(username);
  try {
    const response = await fetch(`${BASE_URL}/users/${sanitized}`);
    if (!response.ok) throw new Error('Foydalanuvchi topilmadi');
    return await response.json();
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
};

/**
 * Fetches user repositories and calculates real stats
 */
export const fetchUserRepos = async (username) => {
  const sanitized = sanitize(username);
  try {
    const response = await fetch(`${BASE_URL}/users/${sanitized}/repos?per_page=100&sort=updated`);
    if (!response.ok) throw new Error('Repozitoriyalar yuklanmadi');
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

    return { repos, langData, totalStars };
  } catch (error) {
    console.error('Error fetching user repos:', error);
    throw error;
  }
};

/**
 * Fetches real activity data and calculates velocity
 */
export const fetchUserActivity = async (username) => {
  const sanitized = sanitize(username);
  try {
    const response = await fetch(`${BASE_URL}/users/${sanitized}/events/public?per_page=100`);
    if (!response.ok) throw new Error('Faollik yuklanmadi');
    const events = await response.json();
    
    if (!Array.isArray(events)) return { chartData: [], velocity: 0, heatmap: [] };

    const activityMap = {};
    events.forEach(event => {
      const date = new Date(event.created_at).toLocaleDateString('en-US');
      activityMap[date] = (activityMap[date] || 0) + 1;
    });

    // Velocity: Compare recent (first 30 events) vs older (next 30)
    const recent = events.slice(0, 30).length;
    const older = events.slice(30, 60).length;
    const velocity = older > 0 ? ((recent - older) / older) * 100 : 0;

    // Simulate contribution map for Bento Grid (last 90 days)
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

    return {
        chartData: Object.keys(activityMap).map(date => ({
            date,
            commits: activityMap[date]
        })).slice(0, 10).reverse(),
        velocity: Math.round(velocity),
        heatmap
    };
  } catch (error) {
    console.error('Error fetching activity:', error);
    return { chartData: [], velocity: 0, heatmap: [] };
  }
};

/**
 * Fetches raw events and extracts the latest meaningful action
 */
export const fetchUserEvents = async (username) => {
  const sanitized = sanitize(username);
  try {
    const response = await fetch(`${BASE_URL}/users/${sanitized}/events/public?per_page=15`);
    if (!response.ok) throw new Error('Harakatlar yuklanmadi');
    const events = await response.json();
    
    // Extract latest action description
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

    return { events, latestAction };
  } catch (error) {
    console.error('Error fetching events:', error);
    return { events: [], latestAction: "Xatolik yuz berdi" };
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
