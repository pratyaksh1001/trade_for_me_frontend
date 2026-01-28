"use client";

import { Button } from "@/components/ui/button";
import {redirect} from "next/navigation"
export default function Home() {
	function navigate(){
		redirect("/home")
	}
	return (
		<div
			className="hero min-h-screen"
			style={{
				backgroundImage:
					"url(http://127.0.0.1:8000/images/hero_image)",
			}}
		>
			<div className="hero-overlay"></div>
			<div className="hero-content text-neutral-content text-center">
				<div className="max-w-md">
					<h1 className="mb-5 text-5xl font-bold">Trade For Me</h1>
					<p className="mb-5">
						The one stop solution for your trade needs
					</p>
					<button className="btn btn-primary" onClick={navigate} >Get Started</button>
				</div>
			</div>
		</div>
	);
}
