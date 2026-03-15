import TodoDate from "./components/TodoDate.jsx";
import ItemList from "./components/ItemList.jsx";
import History from "./components/History.jsx";
import { AppStateProvider } from "./AppContext.jsx";

function App() {
	return (
		<AppStateProvider>
			<TodoDate />
			<ItemList />
			<History />
		</AppStateProvider>
	);
}

export default App;
