import { useState } from "react";
import { formatHistoryDate } from "../history-storage.js";
import styles from "./HistoryItem.module.css";

function HistoryItem({ snapshot }) {
	const [expanded, setExpanded] = useState(false);
	const formattedDate = formatHistoryDate(snapshot.dateKey);

	const completedItems = snapshot.items.filter(
		(i) => i.status === "completed"
	);
	const pendingItems = snapshot.items.filter((i) => i.status === "pending");
	const pausedItems = snapshot.items.filter((i) => i.status === "paused");

	return (
		<div className={styles.historyItem}>
			<div
				className={styles.header}
				onClick={() => setExpanded(!expanded)}
			>
				<div className={styles.dateSection}>
					<span className={styles.date}>{formattedDate}</span>
					<span className={styles.weekday}>
						{snapshot.date.weekday}
					</span>
				</div>
				<div className={styles.stats}>
					<span className={styles.completed}>
						{completedItems.length} completed
					</span>
					{pendingItems.length > 0 && (
						<span className={styles.pending}>
							{pendingItems.length} pending
						</span>
					)}
					{pausedItems.length > 0 && (
						<span className={styles.paused}>
							{pausedItems.length} paused
						</span>
					)}
				</div>
			</div>
			{expanded && snapshot.items.length > 0 && (
				<div className={styles.details}>
					{snapshot.items.map((item) => (
						<div
							key={item.key}
							className={`${styles.item} ${styles[item.status]}`}
						>
							<span className={styles.itemText}>{item.text}</span>
							<span className={styles.itemStatus}>{item.status}</span>
						</div>
					))}
				</div>
			)}
		</div>
	);
}

export default HistoryItem;
