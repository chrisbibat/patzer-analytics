'use client';

import { MultiSelect, MultiSelectItem } from "@tremor/react";
import LineChart from "@/components/charts/LineChart";
import { Button } from "@nextui-org/button";
import { useState } from "react";

const data = [
	{
		overallRating: 2000,
		openingRating: 1200,
		middleGameRating: 1500,
		endgameRating: 2000,
		date: '2023-12-31'
	},
	{
		overallRating: 1760,
		openingRating: 2150,
		middleGameRating: 1800,
		endgameRating: 1940,
		date: '2024-01-01'
	},
	{
		overallRating: 1200,
		openingRating: 1500,
		middleGameRating: 1400,
		endgameRating: 2500,
		date: '2024-01-02'
	},
	{
		overallRating: 2000,
		openingRating: 1200,
		middleGameRating: 1500,
		endgameRating: 2000,
		date: '2024-01-03'
	},
	{
		overallRating: 2050,
		openingRating: 1305,
		middleGameRating: 1640,
		endgameRating: 1324,
		date: '2024-01-04'
	}
];

const selectOptions = [
	{
		value: 'overallRating',
		label: 'Overall Rating'
	},
	{
		value: 'openingRating',
		label: 'Opening Rating'
	},
	{
		value: 'middleGameRating',
		label: 'Middle Game Rating'
	},
	{
		value: 'endgameRating',
		label: 'Endgame Rating'
	},
]

export default function Home() {
	const [categories, setCategories] = useState(['overallRating']);

	return (
		<section className="flex flex-col items-center justify-center gap-4 py-8 md:py-10">
			<div className="max-w-sm mx-auto space-y-6">
				<MultiSelect defaultValue={categories} onValueChange={setCategories} style={{width: '100%'}}>
					{selectOptions.map(option => (
						<MultiSelectItem key={option.value} value={option.value}>
							{option.label}
						</MultiSelectItem>
					))}
				</MultiSelect>
			</div>

			<LineChart data={data} title="ELO" xAxis="date" categories={Array.from(categories)} />

			<Button color="primary" size="lg">
				Upload Games
			</Button>
		</section>
	);
}