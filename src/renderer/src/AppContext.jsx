import { createContext, useContext, useReducer } from "react";
import { loadState, saveState } from "./local-storage.js";
import { format, parseISO, isToday, isYesterday } from "date-fns";

export const AppContext = createContext();

export function useAppState() {
	return useContext(AppContext)[0];
}

export function useAppReducer() {
	return useContext(AppContext)[1];
}

export function useItems() {
	const { items } = useAppState();

	const pending = items.filter((item) => item.status === "pending");
	const paused = items.filter((item) => item.status === "paused");
	const completed = items.filter((item) => item.status === "completed");

	return { pending, paused, completed };
}

const appStateReducer = (state, action) => {
	let nd = new Date();

	let currentDate = {
		day: format(nd, "dd"),
		dayDisplay: format(nd, "d"),
		month: format(nd, "MM"),
		monthDisplay: format(nd, "MMM"),
		year: format(nd, "y"),
		weekday: format(nd, "EEEE"),
	};

	switch (action.type) {
		case "ADD_ITEM": {
			const newState = { ...state, items: state.items.concat(action.item) };
			saveState(newState);
			return newState;
		}
		case "UPDATE_ITEM": {
			const newItems = state.items.map((i) => {
				if (i.key === action.item.key) {
					return Object.assign({}, i, {
						status: action.item.status,
					});
				}
				return i;
			});
			
			// Add to history when item is completed
			const completedItem = newItems.find(i => i.key === action.item.key && i.status === "completed");
			let newHistory = state.history || [];
			
			if (completedItem && !newHistory.find(h => h.key === completedItem.key)) {
				newHistory = [...newHistory, {
					...completedItem,
					completedAt: new Date().toISOString()
				}];
			}
			
			const newState = { ...state, items: newItems, history: newHistory };
			saveState(newState);
			return newState;
		}
		case "DELETE_ITEM": {
			const newState = {
				...state,
				items: state.items.filter((item) => item.key !== action.item.key),
			};
			saveState(newState);
			return newState;
		}
		case "RESET_ALL": {
			const newItems = state.items
				.filter((item) => item.status !== "completed")
				.map((i) => {
					if (i.status === "paused") {
						return Object.assign({}, i, {
							status: "pending",
						});
					}
					return i;
				});
			const newState = { ...state, items: newItems, date: currentDate };
			saveState(newState);
			return newState;
		}
		default:
			return state;
	}
};

export function AppStateProvider({ children }) {
	let initialState = loadState();

	if (initialState === undefined) {
		let nd = new Date();

		initialState = {
			items: [],
			history: [],
			date: {
				day: format(nd, "dd"),
				dayDisplay: format(nd, "d"),
				month: format(nd, "MM"),
				monthDisplay: format(nd, "MMM"),
				year: format(nd, "y"),
				weekday: format(nd, "EEEE"),
			},
		};
	}

	saveState(initialState);

	const value = useReducer(appStateReducer, initialState);
	return (
		<div className="App">
			<AppContext.Provider value={value}>{children}</AppContext.Provider>
		</div>
	);
}
