import React from "react";
import { useAppState } from "../AppContext.jsx";
import { format, parseISO, isToday, isYesterday } from "date-fns";
import { Accordion, AccordionItem, AccordionButton, AccordionPanel } from "@reach/accordion";
import "@reach/accordion/styles.css";
import styles from "./History.module.css";

const History = () => {
	const { history } = useAppState();

	const formatDate = (dateString) => {
		const date = parseISO(dateString);
		if (isToday(date)) return "Today";
		if (isYesterday(date)) return "Yesterday";
		return format(date, "MMMM dd, yyyy");
	};

	const groupByDate = () => {
		return history.reduce((groups, item) => {
			const date = formatDate(item.completedAt);
			if (!groups[date]) groups[date] = [];
			groups[date].push(item);
			return groups;
		}, {});
	};

	const groupedHistory = groupByDate();

	return (
		<div className={styles.historyContainer}>
			<Accordion>
				{Object.keys(groupedHistory).map((date) => (
					<AccordionItem key={date} value={date}>
						<AccordionButton>
							<span style={{ flex: 1, textAlign: "left", fontWeight: "bold" }}>{date}</span>
						</AccordionButton>
						<AccordionPanel>
							<ul className={styles.historyList}>
								{groupedHistory[date].map((item) => (
									<li key={item.key} className={styles.historyItem}>
										{item.text}
										<span className={styles.historyTime}>
											{format(parseISO(item.completedAt), "h:mm a")}
										</span>
									</li>
								))}
							</ul>
						</AccordionPanel>
					</AccordionItem>
				))}
			</Accordion>
		</div>
	);
};

export default History;