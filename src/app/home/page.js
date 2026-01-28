"use client";

import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";

import Cookies from "js-cookie";
import {api} from "@/backend_link";

import {
	Carousel, CarouselContent, CarouselItem,
} from "@/components/ui/carousel";

import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Button} from "@/components/ui/button";

import Autoplay from "embla-carousel-autoplay";
import cookies from "js-cookies/src/cookies";
import button from "daisyui/components/button";

export default function HomePage() {
	const router = useRouter();

	const [username, setUsername] = useState(null);
	const [loading, setLoading] = useState(true);

	async function checkAuth() {
		const token = Cookies.get("token");

		if (!token) {
			setLoading(false);
			return;
		}

		try {
			const res = await api.post("/auth", {token});
			setUsername(res.data.username);
		} catch (err) {
			Cookies.remove("token");
			setUsername(null);
		} finally {
			setLoading(false);
		}
	}


	function logout() {
		setUsername(null);
		cookies.remove("token");

	}

	useEffect(() => {
		checkAuth();
	}, []);

	return (<main className="text-white">
		{/* ---------------- NAVBAR ---------------- */}
		<div className="navbar bg-base-100 shadow-sm">
			<div className="navbar-start">
				<a className="btn btn-ghost text-xl">
					<img
						className="w-20"
						src="http://127.0.0.1:8000/images/product_image"
						alt="logo"
					/>
				</a>
			</div>

			<div className="navbar-center hidden lg:flex">
				<ul className="menu menu-horizontal px-1">
					<li><a>Item 1</a></li>
					<li><a>Item 2</a></li>
					<li><a>Item 3</a></li>
				</ul>
			</div>

			<div className="navbar-end">
				{!loading && (username ? (<span className="mr-4 font-semibold">
                Welcome, {username}

              </span>
				) : (<Button onClick={() => router.push("/login")}>
					Login
				</Button>))}
			</div>
		</div>

		{/* ---------------- HERO CAROUSEL ---------------- */}
		<section className="mx-auto mt-6 max-w-6xl">
			<Carousel plugins={[Autoplay({delay: 5000})]}>
				<CarouselContent>
					{["Trade smarter, not harder", "Be AHEAD of others with AI", "Know it ALL",].map((text, index) => (
						<CarouselItem key={index}>
							<div className="relative h-[350px] rounded-xl bg-neutral-900 overflow-hidden">
								<img
									src="https://images.unsplash.com/photo-1642790106117-e829e14a795f"
									className="h-full w-full object-cover opacity-40"
									alt=""
								/>
								<div className="absolute inset-0 flex items-center justify-center">
									<h1 className="text-4xl font-bold md:text-5xl">
										{text}
									</h1>
								</div>
							</div>
						</CarouselItem>))}
				</CarouselContent>
			</Carousel>
		</section>

		{/* ---------------- CARDS ---------------- */}
		<section className="mx-auto mt-12 grid max-w-6xl gap-6 px-4 md:grid-cols-3">
			<Card className="flex flex-col overflow-hidden">
				<img
					src="https://images.unsplash.com/photo-1642790106117-e829e14a795f"
					className="h-48 w-full object-cover"
					alt=""
				/>
				<CardHeader>
					<CardTitle>Trade smarter, not harder</CardTitle>
				</CardHeader>
				<CardContent className="flex flex-col gap-4">
					<p className="text-sm text-muted-foreground">
						Lorem ipsum dolor sit amet, consectetur adipiscing elit.
					</p>
					<Button onClick={() => router.push("/market")}>
						Dive In
					</Button>
				</CardContent>
			</Card>

			<Card className="flex flex-col overflow-hidden">
				<img
					src="https://images.unsplash.com/photo-1633158829875-e5316a358c6f"
					className="h-48 w-full object-cover"
					alt=""
				/>
				<CardHeader>
					<CardTitle>Be AHEAD of others with AI</CardTitle>
				</CardHeader>
				<CardContent className="flex flex-col gap-4">
					<p className="text-sm text-muted-foreground">
						Lorem ipsum dolor sit amet.
					</p>
					<Button>Dive In</Button>
				</CardContent>
			</Card>

			<Card className="flex flex-col overflow-hidden">
				<img
					src="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3"
					className="h-48 w-full object-cover"
					alt=""
				/>
				<CardHeader>
					<CardTitle>Know it ALL</CardTitle>
				</CardHeader>
				<CardContent className="flex flex-col gap-4">
					<p className="text-sm text-muted-foreground">
						Lorem ipsum dolor sit amet.
					</p>
					<Button>Dive In</Button>
				</CardContent>
			</Card>
		</section>
	</main>);
}
