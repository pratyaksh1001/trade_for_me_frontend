"use client";

import {useState} from "react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import cookies from "js-cookies/src/cookies";
import {useRouter} from "next/navigation";
import {redirect} from "next/navigation"


import {api} from "@/backend_link";
import {router} from "next/client";

export default function LoginPage() {


	const [formData, setFormData] = useState({
		email: "",
		password: "",
	});


	function handleChange(e) {
		setFormData({
			...formData,
			[e.target.name]: e.target.value,
		});
	}


	async function handleSubmit(e) {
		e.preventDefault();


		const res = await api.post("/login", formData);
		console.log(res.data);
		cookies.setItem("token", res.data.token);
		cookies.setItem("username", res.data.username);
		cookies.setItem("email", res.data.email);
		localStorage.setItem("username", res.data.username);
		redirect("/home")
	}



	return (
		<div className="flex min-h-screen items-center justify-center bg-neutral-900">
			<form
				onSubmit={handleSubmit}
				className="w-full max-w-sm space-y-4 rounded-xl bg-neutral-800 p-6"
			>
				<Input
					type="email"
					name="email"
					placeholder="Email"
					value={formData.email}
					onChange={handleChange}
					required
				/>

				<Input
					type="password"
					name="password"
					placeholder="Password"
					value={formData.password}
					onChange={handleChange}
					required
				/>

				<Button type="submit" className="w-full">
					Login
				</Button>
			</form>
		</div>
	);
}
