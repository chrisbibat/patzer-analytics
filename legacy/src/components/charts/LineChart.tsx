import { Card, LineChart as TremorLineChart, Title } from "@tremor/react";

const colors = ["red",  "emerald", "teal", "cyan", "blue", "indigo", "rose"]

export default function LineChart(props: {
	title: string;
	data: any;
	xAxis: string;
	categories: string[];
}) {
	const { title, data, xAxis, categories} = props;

	return  (
		<Card>
		  <Title>{title}</Title>
		  <TremorLineChart
			className="mt-6"
			data={data}
			index={xAxis}
			categories={categories}
			colors={colors.slice(0, categories.length)}
		  />
		</Card>
	  );
}