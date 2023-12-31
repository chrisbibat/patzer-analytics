import Chart from "@/components/AreaChart";
import { Button } from "@nextui-org/button";

export default function Home() {
	return (
		<section className="flex flex-col items-center justify-center gap-4 py-8 md:py-10">

			<Chart />

			<Button 
				color="primary"
				size="lg"
			>
				Upload Games
			</Button>

		</section>
	);
}
