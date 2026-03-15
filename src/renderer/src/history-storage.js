import { format, parseISO, isToday, isYesterday } from "date-fns";

const HISTORY_KEY = "todometer-history";

export const loadHistory = () => {
	try {
		const serializedHistory = localStorage.getItem(HISTORY_KEY);
		if (serializedHistory === null) {
			return [];
		}
		return JSON.parse(serializedHistory);
	} catch (err) {
		return [];
	}
};

export const saveHistory = (history) => {
	try {
		const serializedHistory = JSON.stringify(history);
		localStorage.setItem(HISTORY_KEY, serializedHistory);
	} catch (err) {
		console.error(err);
	}
};

export const saveDailySnapshot = (items, currentDate) => {
	const history = loadHistory();
	const dateKey = format(new Date(), "yyyy-MM-dd");

	const existingIndex = history.findIndex((h) => h.dateKey === dateKey);

	const snapshot = {
		dateKey,
		date: currentDate,
		items: items.map((item) => ({
			...item,
		})),
		completedCount: items.filter((i) => i.status === "completed").length,
		pendingCount: items.filter((i) => i.status === "pending").length,
		pausedCount: items.filter((i) => i.status === "paused").length,
		totalCount: items.length,
	};

	let newHistory;
	if (existingIndex >= 0) {
		newHistory = [...history];
		newHistory[existingIndex] = snapshot;
	} else {
		newHistory = [snapshot, ...history];
	}

	saveHistory(newHistory);
	return newHistory;
};

export const formatHistoryDate = (dateKey) => {
	const date = parseISO(dateKey);
	if (isToday(date)) {
		return "Today";
	}
	if (isYesterday(date)) {
		return "Yesterday";
	}
	return format(date, "MMM d, yyyy");
};

export const clearHistory = () => {
	try {
		localStorage.removeItem(HISTORY_KEY);
	} catch (err) {
		console.error(err);
	}
};
