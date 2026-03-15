import TodoDate from "./components/TodoDate.jsx";
import ItemList from "./components/ItemList.jsx";
import HistoryList from "./components/HistoryList.jsx";
import { AppStateProvider } from "./AppContext.jsx";

function App() {
	return (
		<AppStateProvider>
			<TodoDate />
			<ItemList />
			<HistoryList />
		</AppStateProvider>
	);
}

export default App;
