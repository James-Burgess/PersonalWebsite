import { allCvs } from "../../cv/cv-index.js";
import { renderCV, renderPasswordForm } from "../../cv/template.js";
import { renderContactForm } from "./contact-form.js";

const BOT_PATTERN =
	/bot|crawler|spider|scraper|ai|gpt|llm|claude|gemini|copilot|perplexity|anthropic|openai|googlebot|bingbot|duckduckbot|baiduspider/i;

const CLI_UA_PATTERN = /\b(curl|wget|httpie|fetch)\b/i;

const BASE_HEADERS = {
	"X-Frameworks": "0",
	"X-Try": "curl -s https://jimmyb.co.za",
	"X-License": "WTFPL",
	"X-Content-Type-Options": "nosniff",
	"Referrer-Policy": "no-referrer",
};

function findCvByPassword(password) {
	return allCvs.find((cv) => cv.password === password) || null;
}

function negotiateRootTarget(url, request) {
	const format = (url.searchParams.get("format") || "").toLowerCase();
	const accept = (request.headers.get("Accept") || "").toLowerCase();
	const userAgent = request.headers.get("User-Agent") || "";

	if (format === "json") {
		return { assetPath: "/resume.json", contentType: "application/json; charset=utf-8" };
	}
	if (format === "md") {
		return { assetPath: "/resume.md", contentType: "text/markdown; charset=utf-8" };
	}
	if (format === "py") {
		return { assetPath: "/poly/", contentType: "text/x-python; charset=utf-8" };
	}
	if (format === "txt") {
		return { assetPath: "/ansi.txt", contentType: "text/plain; charset=utf-8" };
	}
	if (format === "html") {
		return { assetPath: "/", contentType: "text/html; charset=utf-8" };
	}

	if (accept.includes("application/json")) {
		return { assetPath: "/resume.json", contentType: "application/json; charset=utf-8" };
	}
	if (accept.includes("text/markdown")) {
		return { assetPath: "/resume.md", contentType: "text/markdown; charset=utf-8" };
	}
	if (accept.includes("text/x-python")) {
		return { assetPath: "/poly/", contentType: "text/x-python; charset=utf-8" };
	}
	if (accept.includes("text/plain") || CLI_UA_PATTERN.test(userAgent)) {
		return { assetPath: "/ansi.txt", contentType: "text/plain; charset=utf-8" };
	}

	return { assetPath: "/", contentType: "text/html; charset=utf-8" };
}

async function serveAsset(env, request, assetPath, contentType, extraHeaders = {}) {
	if (!env.ASSETS) {
		return new Response("Not found", { status: 404 });
	}
	const assetUrl = new URL(assetPath, request.url);
	const assetReq = new Request(assetUrl.toString(), {
		method: request.method === "HEAD" ? "HEAD" : "GET",
	});
	const res = await env.ASSETS.fetch(assetReq);
	const headers = new Headers(res.headers);
	if (contentType) {
		headers.set("Content-Type", contentType);
	}
	for (const [k, v] of Object.entries(BASE_HEADERS)) {
		headers.set(k, v);
	}
	for (const [k, v] of Object.entries(extraHeaders)) {
		headers.set(k, v);
	}
	return new Response(res.body, {
		status: res.status,
		statusText: res.statusText,
		headers,
	});
}

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		const isReadMethod = request.method === "GET" || request.method === "HEAD";

		if (isReadMethod && url.pathname === "/") {
			const { assetPath, contentType } = negotiateRootTarget(url, request);
			return serveAsset(env, request, assetPath, contentType, {
				Vary: "Accept, User-Agent",
			});
		}

		if (isReadMethod && (url.pathname === "/poly" || url.pathname === "/poly/")) {
			return serveAsset(env, request, "/poly/", "text/html; charset=utf-8", {
				Vary: "Accept, User-Agent",
			});
		}

		if (isReadMethod && (url.pathname === "/robots" || url.pathname === "/robots/")) {
			const userAgent = request.headers.get("User-Agent") || "";
			const isBot = BOT_PATTERN.test(userAgent);
			const hasQueryParams = url.searchParams.toString().length > 0;

			if (isBot || hasQueryParams) {
				return serveAsset(env, request, "/robots-ai.txt", "text/plain; charset=utf-8", {
					Vary: "User-Agent",
				});
			}

			return serveAsset(env, request, "/robots/", "text/html; charset=utf-8", {
				Vary: "User-Agent",
			});
		}

		if (url.pathname === "/resume") {
			const password = url.searchParams.get("password");

			if (!password) {
				return new Response(renderPasswordForm(false), {
					headers: { "Content-Type": "text/html" },
				});
			}

			const cvData = findCvByPassword(password);

			if (!cvData) {
				return new Response(renderPasswordForm(true), {
					headers: { "Content-Type": "text/html" },
				});
			}

			return new Response(renderCV(cvData), {
				headers: { "Content-Type": "text/html" },
			});
		}

		if (url.pathname === "/contact") {
			if (request.method === "GET") {
				return new Response(
					renderContactForm(false, false, env.TURNSTILE_SITE_KEY),
					{
						headers: { "Content-Type": "text/html" },
					},
				);
			}

			if (request.method === "POST") {
				try {
					const formData = await request.formData();
					const turnstileToken = formData.get("cf-turnstile-response") || "";

					const verifyRes = await fetch(
						"https://challenges.cloudflare.com/turnstile/v0/siteverify",
						{
							method: "POST",
							headers: { "Content-Type": "application/x-www-form-urlencoded" },
							body: `secret=${encodeURIComponent(env.TURNSTILE_SECRET_KEY)}&response=${encodeURIComponent(turnstileToken)}`,
						},
					);
					const verifyData = await verifyRes.json();

					if (!verifyData.success) {
						return new Response(
							renderContactForm(false, "captcha", env.TURNSTILE_SITE_KEY),
							{
								headers: { "Content-Type": "text/html" },
							},
						);
					}

					const name = formData.get("name") || "";
					const email = formData.get("email") || "";
					const message = formData.get("message") || "";

					const ntfyBody = `From: ${name} <${email}>\n\n${message}`;

					const ntfyResponse = await fetch("https://ntfy.sh/jimmybcoza", {
						method: "POST",
						body: ntfyBody,
						headers: { Title: "jimmyb.co.za contact" },
					});

					if (!ntfyResponse.ok) throw new Error("ntfy failed");

					return new Response(
						renderContactForm(true, false, env.TURNSTILE_SITE_KEY),
						{
							headers: { "Content-Type": "text/html" },
						},
					);
				} catch (err) {
					return new Response(
						renderContactForm(false, "send", env.TURNSTILE_SITE_KEY),
						{
							headers: { "Content-Type": "text/html" },
						},
					);
				}
			}
		}

		if (env.ASSETS) {
			const res = await env.ASSETS.fetch(request);
			const headers = new Headers(res.headers);
			for (const [k, v] of Object.entries(BASE_HEADERS)) {
				headers.set(k, v);
			}
			return new Response(res.body, {
				status: res.status,
				statusText: res.statusText,
				headers,
			});
		}

		return new Response("Not found", { status: 404 });
	},
};
