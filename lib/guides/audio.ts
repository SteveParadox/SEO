import type { EvaluationGuide } from "../evaluation-guides";

export const audio: Record<string, EvaluationGuide & { title: string; description: string }> = {
  "alternatives/riverside": {
    title: "Riverside alternatives for remote video interviews",
    description: "Compare Zencastr and StreamYard for a two-person interview. Check guest uploads, separate camera files and whether you can recut a live show.",
    revisedAt: "2026-12-20",
    heading: "Can you recut a two-person interview?",
    summary: "Try Zencastr for a recorded interview and StreamYard if the audience watches live. Suppose a guest gives a great answer while the host is on screen. To cut to the guest afterwards, you need their camera file for those seconds. A recording of the broadcast alone won’t give you that shot.",
    choices: [
      {
        name: "Zencastr",
        fit: "Each person records on their own device. You can download just the guest’s tracks if you need to replace one shot.",
        tradeoff: "Keep the guest in the room until their upload finishes. A host can finish uploading while a guest still has files in transit.",
      },
      {
        name: "StreamYard",
        fit: "For a live interview, save the broadcast with its graphics and cut clips from the separate camera recordings.",
        tradeoff: "Live local recording requires a paid plan. Enable it before the show. You can’t reconstruct missing camera files later.",
      },
    ],
    checks: [
      {
        task: "Record a short practice call. Have the guest hold up a handwritten word while the host is speaking.",
        pass: "The guest’s downloaded video shows the word in full, even if the preview showed only the host.",
      },
      {
        task: "Put on headphones at both ends. Have the host tap a pencil while the guest reads a sentence.",
        pass: "Muting the host’s track removes the tapping without cutting a word from the guest.",
      },
      {
        task: "Have the guest clap on camera near the beginning and end of a ten-minute take.",
        pass: "After you line up the first clap with the sound, the last clap still matches the picture.",
      },
      {
        task: "Stop recording and check the upload status for both people before anyone leaves.",
        pass: "Both uploads finish. Open the downloaded guest file and play the last sentence to catch a truncated recording.",
      },
    ],
    sources: [
      { label: "Riverside’s per-person upload indicators", url: "https://support.riverside.com/hc/en-us/articles/5287442440093-Confirm-participants-tracks-are-uploading" },
      { label: "How Zencastr records each guest", url: "https://support.zencastr.com/en/articles/16920137-how-zencastr-records" },
      { label: "Zencastr upload completion", url: "https://support.zencastr.com/en/articles/17677713-confirm-your-tracks-finished-uploading" },
      { label: "Individual camera files and plan limits in StreamYard", url: "https://support.streamyard.com/hc/en-us/articles/10725401176596-Local-Recording-of-your-Live-Stream" },
    ],
    next: [{ label: "Compare audio recording options", href: "/alternatives/zencastr" }],
  },
  "alternatives/podcastle": {
    title: "Podcastle alternatives for editing spoken audio",
    description: "Podcastle is now Async. Try Descript for transcript edits or Audacity for noise reduction. Use one short voice clip to hear what each edit removes.",
    revisedAt: "2026-12-20",
    heading: "Edit the same false start two ways",
    summary: "Podcastle became Async in January 2026. If you’re looking for your old studio, start there. If you want a different editor, Descript lets you cut a sentence by selecting its words. Audacity gives you direct control over the waveform and lets you hear what its noise filter would discard.",
    choices: [
      {
        name: "Descript",
        fit: "Use the transcript to find a repeated line in a long interview. You can fix a misspelled name without changing the recording.",
        tradeoff: "Correcting the text leaves the spoken take in place. Use the media removal command when you want to cut the sound too.",
      },
      {
        name: "Audacity",
        fit: "Sample a few seconds of steady fan noise to build a noise profile. Preview the removed sound using Residue.",
        tradeoff: "A filter trained on the fan won’t reliably remove a door slam. If you hear speech in the residue, reduce the effect.",
      },
    ],
    checks: [
      {
        task: "Record five seconds of fan noise. Say “We sold fifteen” and immediately correct it to “We sold fifty tickets.” Keep an untouched copy.",
        pass: "Both takes are audible in the original, and the first five seconds contain no speech.",
      },
      {
        task: "Remove the first take and leave a short pause before the correction.",
        pass: "The listener hears one complete sentence starting with “We sold” and ending with “fifty tickets.”",
      },
      {
        task: "Apply noise reduction to a copy. Compare the two versions at the same listening volume.",
        pass: "The fan recedes and the soft consonants in “fifty” and “tickets” still sound clear.",
      },
      {
        task: "Export the finished audio and play it outside the editor without looking at the transcript.",
        pass: "A second listener can write down the right number on the first play. If they hear “fifteen,” revisit the cut before applying more filtering.",
      },
    ],
    sources: [
      { label: "Podcastle’s announcement of the Async name change", url: "https://async.com/announcements/podcastle-is-now-async/" },
      { label: "Descript’s transcript corrections and media removal", url: "https://help.descript.com/script-editing/search-in-script-tool" },
      { label: "Audacity noise profiles and residue preview", url: "https://manual.audacityteam.org/man/noise_reduction.html" },
    ],
    next: [{ label: "Choosing a recorder for remote interviews", href: "/alternatives/riverside" }],
  },
  "alternatives/zencastr": {
    title: "Zencastr alternatives for multitrack podcast audio",
    description: "Compare Riverside and Cleanfeed Pro for an audio panel. Test a late guest, isolate each speaker and give your editor files that line up.",
    revisedAt: "2026-12-20",
    heading: "Where should a late guest’s track start?",
    summary: "Choose Riverside if you want to download audio with silence added before a guest joins. Consider Cleanfeed Pro if your producer needs to open separate audio files while the session continues. If you only need one file per speaker, Zencastr already offers that through View Tracks in the Library.",
    choices: [
      {
        name: "Riverside",
        fit: "For an audio-only session in a supported browser, download aligned WAV files. Place them together at the start of the timeline to preserve a late entrance.",
        tradeoff: "Recordings made in Riverside’s Mac and mobile apps lack that padding. Give the editor the guest’s start time for those raw files.",
      },
      {
        name: "Cleanfeed Pro",
        fit: "Choose Multitrack to save a WAV file for each speaker. You can leave a producer on the call without including their microphone in the recording.",
        tradeoff: "Check the selected speakers before recording. Leaving someone out of the recording also leaves their contributions out of the edit.",
      },
    ],
    checks: [
      {
        task: "Have two hosts record a 30-second introduction before a third speaker joins. Note the actual time of the guest’s first word.",
        pass: "You can deliver three distinct audio tracks and tell the editor where the guest enters.",
      },
      {
        task: "Import the files at the start of an empty timeline. Listen for the third voice during the introduction.",
        pass: "The guest enters at the time you noted. If the guest cuts across the intro, shift only the raw track by the missing offset.",
      },
      {
        task: "Have the hosts take turns saying odd numbers while the guest fills in the even numbers. Listen to the guest file alone.",
        pass: "Only even numbers are audible. With all tracks playing, the count runs in order.",
      },
      {
        task: "Send the practice audio and timing notes to a colleague who has no access to the recording account.",
        pass: "They can reconstruct the intro and the count without asking which file goes where or moving an already aligned track twice.",
      },
    ],
    sources: [
      { label: "Downloading individual Zencastr tracks", url: "https://support.zencastr.com/en/articles/16915662-find-and-download-your-recording-files" },
      { label: "Riverside’s aligned tracks and app exceptions", url: "https://support.riverside.com/hc/en-us/articles/6518046195613-What-is-the-difference-between-an-aligned-track-and-a-raw-track" },
      { label: "Riverside audio formats", url: "https://support.riverside.com/hc/en-us/articles/5260109014045-About-high-quality-tracks" },
      { label: "Selecting and saving tracks in Cleanfeed", url: "https://cleanfeed.net/knowledge/recording-to-separate-tracks" },
      { label: "Cleanfeed Pro recording features", url: "https://cleanfeed.net/pro" },
    ],
    next: [{ label: "Try a spoken-word editing test", href: "/alternatives/podcastle" }],
  },
};
