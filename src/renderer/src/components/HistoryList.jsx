import { useHistory } from "../AppContext.jsx";
import { formatHistoryDate } from "../history-storage.js";
import {
	Accordion,
	AccordionItem,
	AccordionButton,
	AccordionPanel,
} from "@reach/accordion";
import "@reach/accordion/styles.css";
import HistoryItem from "./HistoryItem.jsx";
import styles from "./HistoryList.module.css";
import historyIcon from "../img/history.svg";

function HistoryList() {
	const history = useHistory();

	if (history.length === 0) {
		return null;
	}

	return (
		<div className={styles.historyList}>
			<Accordion collapsible multiple>
				<AccordionItem>
					<AccordionButton className={styles.toggle}>
						<img src={historyIcon} alt="History" />
						<span>History</span>
						<span className={styles.count}>{history.length}</span>
					</AccordionButton>
					<AccordionPanel className={styles.panel}>
						{history.map((snapshot) => (
							<HistoryItem key={snapshot.dateKey} snapshot={snapshot} />
						))}
					</AccordionPanel>
				</AccordionItem>
			</Accordion>
		</div>
	);
}

export default HistoryList;
