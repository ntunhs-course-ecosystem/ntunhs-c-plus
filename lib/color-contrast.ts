export type OklchColor = {
	l: number;
	c: number;
	h: number;
};

export type RgbColor = {
	r: number;
	g: number;
	b: number;
};

function clamp01(value: number): number {
	return Math.min(1, Math.max(0, value));
}

function linearToSrgb(channel: number): number {
	const abs = Math.abs(channel);

	if (abs <= 0.0031308) {
		return 12.92 * channel;
	}

	return Math.sign(channel) * (1.055 * abs ** (1 / 2.4) - 0.055);
}

// OKLCH → sRGB，供 WCAG 對比計算使用 / OKLCH → sRGB for WCAG contrast checks
export function oklchToRgb({ l, c, h }: OklchColor): RgbColor {
	const hueRadians = (h * Math.PI) / 180;
	const a = c * Math.cos(hueRadians);
	const b = c * Math.sin(hueRadians);

	const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
	const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
	const s_ = l - 0.0894841775 * a - 1.291485548 * b;

	const l3 = l_ ** 3;
	const m3 = m_ ** 3;
	const s3 = s_ ** 3;

	const red = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
	const green = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
	const blue = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

	return {
		r: clamp01(linearToSrgb(red)),
		g: clamp01(linearToSrgb(green)),
		b: clamp01(linearToSrgb(blue)),
	};
}

function relativeLuminance({ r, g, b }: RgbColor): number {
	const toLinear = (channel: number) =>
		channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

	return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrastRatio(foreground: RgbColor, background: RgbColor): number {
	const foregroundLuminance = relativeLuminance(foreground);
	const backgroundLuminance = relativeLuminance(background);
	const lighter = Math.max(foregroundLuminance, backgroundLuminance);
	const darker = Math.min(foregroundLuminance, backgroundLuminance);

	return (lighter + 0.05) / (darker + 0.05);
}
