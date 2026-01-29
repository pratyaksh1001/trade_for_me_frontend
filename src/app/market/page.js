"use client";

import { api } from "@/backend_link";
import { useEffect, useState } from "react";
import { redirect } from "next/navigation";
import Cookies from "js-cookie";

import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import cookies from "js-cookies/src/cookies";

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
} from "recharts";

/* ---------------- TOOLTIP ---------------- */
function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;

    return (
        <div className="rounded-lg border border-neutral-700 bg-neutral-900 p-3 text-sm text-white">
            <p className="font-semibold mb-1">{label}</p>
            <p>Open: {d.open}</p>
            <p>High: {d.high}</p>
            <p>Low: {d.low}</p>
            <p>Close: {d.close}</p>
            <p>Volume: {d.volume}</p>
        </div>
    );
}

export default function MarketPage() {
    /* ---------------- AUTH ---------------- */
    const [username, setUsername] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(null);

    useEffect(() => {
        const t = Cookies.get("token");
        const u = Cookies.get("username");

        // Show username immediately if cookie exists
        if (u) setUsername(u);

        setToken(t);

        if (!t) {
            setLoading(false);
            return;
        }

        // Validate token with backend
        api.post("/auth", { token: t })
            .then((r) => {
                setUsername(r.data.username);
                Cookies.set("username", r.data.username, { expires: 1 });
            })
            .catch(() => {
                // DO NOT erase token on refresh failure
                setUsername(null);
            })
            .finally(() => setLoading(false));
    }, []);

    /* ---------------- STATE ---------------- */
    const [search, setSearch] = useState("");
    const [results, setResults] = useState([]);
    const [timeframe, setTimeframe] = useState("TIME_SERIES_DAILY");

    const [symbol, setSymbol] = useState(null);
    const [stockName, setStockName] = useState(null);

    const [ohlc, setOhlc] = useState([]);
    const [latestPrice, setLatestPrice] = useState(null);

    const [news, setNews] = useState([]);
    const [newsLoading, setNewsLoading] = useState(false);

    const [watchlistLoading, setWatchlistLoading] = useState(false);

    /* ---------------- SEARCH ---------------- */
    useEffect(() => {
        if (!search.trim()) return setResults([]);

        const t = setTimeout(async () => {
            try {
                const r = await api.post("/bse/search", {
                    query: search,
                    timeframe,
                });
                setResults(r.data?.result || []);
            } catch (err) {
                console.error("Search failed", err);
            }
        }, 400);

        return () => clearTimeout(t);
    }, [search, timeframe]);

    /* ---------------- GRAPH ---------------- */
    useEffect(() => {
        if (!symbol) return;

        api.get(`/bse/graph?symbol=${symbol}&series=${timeframe}`)
            .then((r) => {
                const raw =
                    typeof r.data === "string" ? JSON.parse(r.data) : r.data;

                const formatted = raw.map((d) => ({
                    date: d.dates,
                    open: d.opens,
                    high: d.highs,
                    low: d.lows,
                    close: d.closes,
                    volume: d.volumes,
                }));

                setOhlc(formatted);

                if (formatted.length > 0) {
                    const last = formatted[formatted.length - 1];
                    setLatestPrice(last.close);
                }
            })
            .catch((err) => {
                console.error("Graph fetch failed", err);
                setOhlc([]);
                setLatestPrice(null);
            });
    }, [symbol, timeframe]);

    /* ---------------- NEWS ---------------- */
    useEffect(() => {
        if (!symbol) return;

        setNewsLoading(true);

        // Pass symbol so backend returns stock-specific news
        api.get(`/bse/news?symbol=${symbol}`)
            .then((r) => {
                // Backend returns: { result: [ { title, body, summary } ] }
                setNews(r.data?.result || []);
            })
            .catch((err) => {
                console.error("News fetch failed", err);
                setNews([]);
            })
            .finally(() => setNewsLoading(false));
    }, [symbol]);

    /* ---------------- SEND DATA ---------------- */
    async function sendStockData(stockSymbol, price) {
        if (!token || !username || !stockSymbol || !price) return;

        try {
            await api.post("/watchlist", {
                token: token,
                username: username,
                stock: stockSymbol,
                price: price,
            });
        } catch (err) {
            console.error("send_data failed", err.response?.data || err);
        }
    }

    /* ---------------- WATCHLIST ---------------- */
    async function addToWatchlist() {
        if (!symbol || !stockName || !token) {
            alert("Please login first");
            return;
        }

        try {
            setWatchlistLoading(true);

            await api.post("/watchlist", {
                symbol: symbol,
                stock: stockName,
                token: token,
            });

            // Send latest stock data
            await sendStockData(symbol, latestPrice);

            alert("Added to watchlist!");
        } catch (err) {
            console.error(err.response?.data || err);
            alert("Failed to add to watchlist");
        } finally {
            setWatchlistLoading(false);
        }
    }

    /* ---------------- SELECT STOCK ---------------- */
    function onSelectStock(s) {
        setSymbol(s.symbol);
        setStockName(s.name);
        setSearch("");
        setResults([]);
        setOhlc([]);
        setNews([]);

        api.post("/bse/stock", {
            symbol: s.symbol,
            name: s.name,
            series: timeframe,
        });

        cookies.setItem("stock", s.symbol);
        cookies.setItem("stock_name", s.name);
        cookies.setItem("timeframe", timeframe);
    }

    /* ---------------- AUTO SEND PRICE UPDATES ---------------- */
    useEffect(() => {
        if (symbol && latestPrice) {
            sendStockData(symbol, latestPrice);
        }
    }, [latestPrice]);

    return (
        <main className="h-screen w-screen bg-neutral-950 text-white flex flex-col">
            {/* ---------------- NAV ---------------- */}
            <header className="flex items-center justify-between px-8 py-4 border-b border-neutral-800">
                <img
                    src="http://127.0.0.1:8000/images/product_image"
                    className="w-20"
                    alt="Logo"
                />

                <div className="flex gap-4 items-center">
                    <select
                        value={timeframe}
                        onChange={(e) => setTimeframe(e.target.value)}
                        className="bg-neutral-900 border border-neutral-700 rounded-md px-4 py-2 text-white"
                    >
                        <option value="TIME_SERIES_DAILY">Daily</option>
                        <option value="TIME_SERIES_WEEKLY">Weekly</option>
                        <option value="TIME_SERIES_MONTHLY">Monthly</option>
                        <option value="TIME_SERIES_INTRADAY">Intraday</option>
                    </select>

                    <div className="relative w-[380px]">
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search stocks..."
                            className="bg-neutral-900 border-neutral-700 text-white"
                        />

                        {results.length > 0 && (
                            <div className="absolute top-11 w-full bg-neutral-900 border border-neutral-800 rounded-lg z-50">
                                {results.map((r) => (
                                    <div
                                        key={r.symbol}
                                        onClick={() => onSelectStock(r)}
                                        className="px-4 py-3 cursor-pointer hover:bg-neutral-800"
                                    >
                                        <p className="font-semibold text-white">
                                            {r.symbol}
                                        </p>
                                        <p className="text-sm text-neutral-200">
                                            {r.name}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {!loading &&
                        (username ? (
                            <span className="text-white">Hi, {username}</span>
                        ) : (
                            <Button onClick={() => redirect("/login")}>
                                Login
                            </Button>
                        ))}
                </div>
            </header>

            {/* ---------------- MAIN ---------------- */}
            <section className="flex-1 grid grid-cols-1 xl:grid-cols-3 gap-6 p-6">
                {/* -------- CHART -------- */}
                <Card className="xl:col-span-2 bg-neutral-900 border-neutral-800">
                    <CardContent className="p-6">
                        {symbol ? (
                            <>
                                <div className="mb-4 flex items-center justify-between">
                                    <div className="text-lg font-semibold text-white">
                                        {stockName} ({symbol})
                                    </div>

                                    <Button
                                        onClick={addToWatchlist}
                                        disabled={watchlistLoading}
                                        className="bg-sky-500 hover:bg-sky-600 text-white"
                                    >
                                        {watchlistLoading
                                            ? "Adding..."
                                            : "+ Watchlist"}
                                    </Button>
                                </div>

                                <div className="h-[420px]">
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <AreaChart data={ohlc}>
                                            <XAxis
                                                dataKey="date"
                                                stroke="#ffffff"
                                            />
                                            <YAxis stroke="#ffffff" />
                                            <Tooltip
                                                content={<CustomTooltip />}
                                            />
                                            <Area
                                                dataKey="close"
                                                stroke="#38bdf8"
                                                fill="rgba(56,189,248,0.25)"
                                                dot={false}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </>
                        ) : (
                            <div className="h-[420px] flex items-center justify-center text-white">
                                Search and select a stock to view the chart
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* -------- NEWS -------- */}
                <Card className="bg-neutral-900 border-neutral-800">
                    <CardContent className="p-6 h-full flex flex-col">
                        <h2 className="text-lg font-semibold mb-4 text-white">
                            Latest News
                        </h2>

                        {newsLoading && (
                            <p className="text-white">Loading...</p>
                        )}

                        {!newsLoading && news.length === 0 && (
                            <p className="text-neutral-400">
                                No news available for this stock
                            </p>
                        )}

                        <div className="space-y-4 overflow-y-auto">
                            {news.map((n, i) => (
                                <div
                                    key={i}
                                    className="border-b border-neutral-800 pb-4"
                                >
                                    <p className="font-semibold text-white">
                                        {n.title}
                                    </p>
                                    <p className="text-sm text-neutral-200 mt-1">
                                        {n.summary}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </section>
        </main>
    );
}
