"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {redirect} from "next/navigation"

import cookies from "js-cookies/src/cookies";

import {api} from "@/backend_link";
import {router} from "next/client";

export default function RegisterPage() {
	const [formData, setFormData] = useState({
		username: "",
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
		
		api.post("/register", formData).then((res) => {
			try {
				console.log(res.data.token);
				cookies.setItem("token", res.data.token);
				redirect("/login")
			} catch (e) {
				if(res.data.error){
					alert("user already exist");
				}
			}
			
		}).catch((err) => {
			console.log("error sending form data from register");
		})
	}
	
	return (
		<div className="flex min-h-screen items-center justify-center bg-neutral-900">
			<form
				onSubmit={handleSubmit}
				className="w-full max-w-sm space-y-4 rounded-xl bg-neutral-800 p-6"
			>
				<Input
					name="username"
					placeholder="Username"
					value={formData.username}
					onChange={handleChange}
				/>
				
				<Input
					type="email"
					name="email"
					placeholder="Email"
					value={formData.email}
					onChange={handleChange}
				/>
				
				<Input
					type="password"
					name="password"
					placeholder="Password"
					value={formData.password}
					onChange={handleChange}
				/>
				
				<Button type="submit" className="w-full">
					Register
				</Button>
			</form>
		</div>
	);
}
