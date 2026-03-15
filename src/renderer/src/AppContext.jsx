import { createContext, useContext, useReducer, useEffect } from "react";
import { loadState, saveState } from "./local-storage.js";
import { format } from "date-fns";
import { loadHistory, saveDailySnapshot } from "./history-storage.js";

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

export function useHistory() {
	const { history } = useAppState();
	return history || [];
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
			const newState = { ...state, items: newItems };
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
		case "LOAD_HISTORY": {
			return { ...state, history: action.history };
		}
		default:
			return state;
	}
};

export function AppStateProvider({ children }) {
	let initialState = loadState();
	const initialHistory = loadHistory();

	if (initialState === undefined) {
		let nd = new Date();

		initialState = {
			items: [],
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

	initialState.history = initialHistory;

	saveState(initialState);

	const [state, dispatch] = useReducer(appStateReducer, initialState);

	useEffect(() => {
		const history = loadHistory();
		if (history.length > 0) {
			dispatch({ type: "LOAD_HISTORY", history });
		}
	}, []);

	useEffect(() => {
		if (state.items.length > 0) {
			const history = saveDailySnapshot(state.items, state.date);
			dispatch({ type: "LOAD_HISTORY", history });
		}
	}, [state.items]);

	const value = [state, dispatch];
	return (
		<div className="App">
			<AppContext.Provider value={value}>{children}</AppContext.Provider>
		</div>
	);
}
