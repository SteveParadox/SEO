import { type Calculator, type Values, usd } from "./types"

const format = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 3 })
const duration = (v: Values) => v.minutes * 60 + v.seconds
const kbps = (value: number) => format(value / 1000) + " Mbps"
const size = (kilobits: number) => {
  const mb = kilobits / 8000
  if (mb < 1) return format(kilobits / 8) + " kB"
  if (mb < 1000) return format(mb) + " MB"
  return format(mb / 1000) + " GB"
}

// All rates use whole kbit/s and sizes use decimal kB. Keep the floor until
// after the reserve so the suggested encoder target never rounds up.
function availableKbps(v: Values) {
  const targetKB = Math.round(v.limit * 1000)
  return Math.floor(targetKB * 8 * (100 - v.reserve) / (duration(v) * 100))
}

export const storage: Calculator = {
  slug: "video-bitrate-calculator",
  title: "Video bitrate and storage calculator",
  description: "Estimate video file size from bitrate and duration, or find a bitrate that fits an upload limit. Include audio, extra takes and backup copies.",
  fields: [
    { key: "mode", label: "What do you need?", initial: 0, options: [
      { value: 0, label: "File size from bitrate" },
      { value: 1, label: "Video bitrate for a file size limit" },
    ] },
    { key: "minutes", label: "Minutes", initial: 10, max: 10080, integer: true },
    { key: "seconds", label: "Extra seconds", initial: 0, max: 59, integer: true },
    { key: "video", label: "Average video bitrate", initial: 8, unit: "Mbps", min: 0.001, max: 100000,
      visible: v => v.mode === 0, hint: "Use the video stream alone. The example uses 8 Mbps for 1080p SDR at 30 fps." },
    { key: "limit", label: "Upload limit per file", initial: 500, unit: "MB", min: 0.001, max: 1000000,
      visible: v => v.mode === 1 },
    { key: "reserve", label: "Space to leave unused", initial: 2, unit: "%", max: 50, integer: true, visible: v => v.mode === 1,
      hint: "An optional margin for the container and encoder variation. Check the actual export before uploading." },
    { key: "audio", label: "Combined audio bitrate", initial: 384, unit: "kbps", max: 100000, integer: true,
      hint: "Add all audio tracks together. Enter 0 for silent footage." },
    { key: "takes", label: "Takes saved", initial: 1, min: 1, max: 10000, integer: true, advanced: true,
      hint: "Include the take you’ll use. Each take has the duration and bitrate above." },
    { key: "backups", label: "Extra copies per take", initial: 0, max: 20, integer: true, advanced: true },
    { key: "capacity", label: "Available storage", initial: 0, unit: "GB", advanced: true,
      hint: "Enter free space to check how many full sets of copies will fit. Use 0 to skip." },
    { key: "price", label: "Monthly price per GB", initial: 0, unit: "USD", advanced: true,
      hint: "Optional. Use your own rate if you pay to store all copies. Enter 0 to skip." },
  ],
  validate(v) {
    if (!duration(v)) return "Enter a duration of at least one second."
    if ([v.mode === 1 ? v.limit : v.video, v.capacity].some(x => Number(x.toFixed(3)) !== x))
      return "Use up to three decimal places for bitrate, file size and available storage."
    if (v.mode === 1 && availableKbps(v) <= v.audio)
      return "There’s no room for video at 1 kbps or more. Increase the file limit or reduce the duration, audio bitrate or margin."
  },
  calculate(v) {
    const reverse = v.mode === 1
    const video = reverse ? availableKbps(v) - v.audio : Math.round(v.video * 1000)
    const combined = video + v.audio
    const file = duration(v) * combined
    const copies = v.backups + 1
    const count = v.takes * copies
    const total = file * count
    const filesThatFit = Math.floor(Math.round(v.capacity * 1000) * 8000 / file)
    const sets = Math.floor(filesThatFit / copies)
    const monthly = total / 8000000 * v.price
    return {
      label: reverse ? "Target video bitrate" : "Estimated size per file",
      value: reverse ? kbps(video) : size(file),
      note: reverse
        ? "Set your encoder to " + format(video) + " kbps for video. The estimate leaves " + format(v.reserve) + "% of the limit aside before rounding down."
        : kbps(combined) + " including audio for " + format(duration(v)) + " seconds, before container overhead.",
      rows: [
        ...(reverse ? [{ label: "Estimated size with audio", value: size(file) }] : []),
        { label: "Video stream", value: size(video * duration(v)) },
        { label: "Audio tracks", value: size(v.audio * duration(v)) },
        { label: "Storage for all files", value: size(total),
          detail: format(v.takes) + (v.takes === 1 ? " take" : " takes") + " × " + format(copies) +
            (copies === 1 ? " copy" : " copies") + " including the original." },
        ...(v.capacity ? [{ label: "Complete takes that fit", value: format(sets),
          detail: "Includes all requested copies of each take, before container overhead." }] : []),
        ...(v.price ? [{ label: "Estimated monthly storage", value: monthly < 0.01 ? "<$0.01" : usd(monthly),
          detail: "At your per-GB rate for all files. Excludes transfer fees, minimums and taxes." }] : []),
      ],
      warning: v.capacity && sets < v.takes ? "Your available storage falls short by " + size(total - Math.round(v.capacity * 1000) * 8000) + " before container overhead." : undefined,
    }
  },
  sources: [
    { name: "YouTube upload settings for video and audio", url: "https://support.google.com/youtube/answer/1722171?hl=en" },
    { name: "NIST definitions for MB, GB and GiB", url: "https://physics.nist.gov/cuu/Units/binary.html" },
    { name: "HandBrake on average bitrate and constant quality", url: "https://handbrake.fr/docs/en/latest/technical/video-cq-vs-abr.html" },
  ],
  sections: [
    { title: "How big is a 10-minute video at 8 Mbps?",
      body: "With 384 kbps stereo audio, the two streams total 8.384 Mbps. Multiply by 600 seconds and divide by eight bits per byte to get 628.8 MB. Saving three takes and one backup of each needs about 3.77 GB." },
    { title: "Fitting the same video into 500 MB",
      body: "Leave 2% of the limit unused as an example. That gives both streams 490 MB. Divide the available bits by 600 seconds, subtract 384 kbps for audio and round down to 6,149 kbps for video. Try average bitrate mode and check the exported file. With constant quality, a fast pan can take more space than a still shot." },
    { title: "Why your disk may show a different number",
      body: "This calculator uses decimal units. One GB is 1,000 MB, while one GiB is about 1,074 MB. A file also contains timing and track information. Leave extra room for these parts, subtitles and any editing files you keep." },
  ],
}
