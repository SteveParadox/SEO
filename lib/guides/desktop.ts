import type { EvaluationGuide } from "../evaluation-guides";

export const desktop: Record<string, EvaluationGuide & { title: string; description: string }> = {
  "alternatives/alfred": {
    revisedAt: "2026-12-20",
    title: "Alfred alternatives for Mac users with custom shortcuts",
    description: "Choose Spotlight for apps and files or move Alfred snippets to Raycast. Check for missing keywords and broken placeholders before you switch.",
    heading: "Which parts of Alfred would you miss tomorrow?",
    summary: "Type ?hotkeys and then ?keywords in Alfred. If the commands you actually use just open apps and files, try Spotlight for a day. If you use snippets to answer customers or a keyword to search a team wiki, start with Raycast and bring over one example of each.",
    choices: [
      {
        name: "Raycast",
        fit: "On a Mac, Import Snippets can read Alfred’s snippet collections directly. A Quicklink can take a search term and open the results in your browser.",
        tradeoff: "An imported snippet can lose its keyword if another snippet already uses it. Some Alfred placeholders come through as literal text.",
      },
      {
        name: "Spotlight",
        fit: "Use Command-Space to find an app or document, then Return to open it. For a file, Command-R reveals it in Finder.",
        tradeoff: "If one Alfred keyword runs several steps, count the steps you would have to do by hand. Keep Alfred for the commands you still need.",
      },
    ],
    checks: [
      {
        task: "Open a file you use every morning, then reveal it in Finder without opening it.",
        pass: "Both actions take you to the working copy. Hold Command in Spotlight to check the path if two filenames match.",
      },
      {
        task: "After importing into Raycast, search for a familiar reply by name. Check the keyword beside it.",
        pass: "The keyword is present and unique. If it’s blank, check for a conflict or an Alfred snippet that had auto-expansion turned off.",
      },
      {
        task: "With only one text expander active, expand a dated reply into a blank note.",
        pass: "The date appears once, the cursor lands where you would type the customer’s name and no placeholder braces remain.",
      },
      {
        task: "Rebuild a site search as a Quicklink. Try the phrase “design & research” as the argument.",
        pass: "The destination’s search box contains the entire phrase. If it ends at “design”, check how the link handles the ampersand.",
      },
    ],
    sources: [
      { label: "Alfred shortcut and keyword lookup", url: "https://www.alfredapp.com/help/getting-started/preferences-search/" },
      { label: "Raycast snippet imports and conflicts", url: "https://manual.raycast.com/snippets" },
      { label: "Raycast Quicklink arguments", url: "https://manual.raycast.com/quicklinks" },
      { label: "Apple’s Spotlight keyboard shortcuts", url: "https://support.apple.com/en-us/guide/mac-help/mh26783/mac" },
    ],
    next: [{ label: "Find files that Spotlight misses", href: "/alternatives/spotlight" }],
  },
  "alternatives/spotlight": {
    revisedAt: "2026-12-20",
    title: "Spotlight alternatives for finding missing files on Mac",
    description: "Try Find Any File for filenames on an external drive or Alfred for keyboard searches. A two-file test separates missing names from missing text.",
    heading: "Can you find the file by name, by its contents or neither?",
    summary: "For a missing file on an external drive, try Find Any File first. It can look for a filename on the drive even when Spotlight has no record of it. If Spotlight finds the right file but you want separate commands to open it or reveal its folder, try Alfred.",
    choices: [
      {
        name: "Find Any File",
        fit: "Select the drive or folder and narrow the results by filename, size or modification date. This is useful when you remember the week you saved a file but only part of its name.",
        tradeoff: "Finding a PDF by name won’t tell you whether a phrase inside it is searchable. Find Any File relies on Spotlight for indexed PDF text.",
      },
      {
        name: "Alfred",
        fit: "By default, “find” shows a file in Finder, “open” opens it and “in” searches the contents.",
        tradeoff: "Alfred also uses the Mac’s metadata index. If both launchers miss the same file, check the folder’s search settings before changing apps again.",
      },
    ],
    checks: [
      {
        task: "Save a plain text file named Orchard-47.txt containing “violet telescope” in Documents. Put a copy in the folder where searches fail.",
        pass: "You can open both copies directly in Finder. If one is unavailable, check the drive connection or download the file first.",
      },
      {
        task: "Give Spotlight time to index the files, then search for Orchard-47. Select each result and hold Command to see its path.",
        pass: "You see both locations. If only Documents appears, check whether Spotlight excludes the other folder.",
      },
      {
        task: "In Find Any File, limit the search to the second folder and look for Orchard-47 by name.",
        pass: "If only Find Any File shows the copy, you can retrieve it there while you check the Spotlight index.",
      },
      {
        task: "Try the words “violet telescope” in Spotlight and “in violet telescope” in Alfred without the quotation marks.",
        pass: "A filename match with no text match narrows the problem to content search. Repeat with an actual work file before choosing a replacement.",
      },
    ],
    sources: [
      { label: "Apple’s guide to Spotlight indexing and exclusions", url: "https://support.apple.com/en-us/102321" },
      { label: "Find Any File search options and PDF limits", url: "https://findanyfile.app/" },
      { label: "Alfred file search commands", url: "https://www.alfredapp.com/help/features/file-search/" },
      { label: "Alfred file search troubleshooter", url: "https://www.alfredapp.com/help/troubleshooting/indexing/" },
    ],
    next: [{ label: "Compare Alfred with Raycast and Spotlight", href: "/alternatives/alfred" }],
  },
  "alternatives/mendeley": {
    revisedAt: "2026-12-20",
    title: "Mendeley alternatives for Word and LaTeX citations",
    description: "Moving to Zotero or JabRef? Check which Word citations will stay editable, what a BibTeX export leaves behind and how to test a chapter first.",
    heading: "Check the citation tool that created your draft",
    summary: "If you wrote your thesis with Mendeley Cite in Word, finish the draft there unless you’re ready to reinsert its citations. Zotero can import the library, but it can’t read those citation fields. Older citations from Mendeley Desktop can relink in Zotero. For a LaTeX project built around a .bib file, try JabRef.",
    choices: [
      {
        name: "Zotero",
        fit: "Use File → Import and select the Mendeley online import to bring over your synced personal library and its folder structure.",
        tradeoff: "Group libraries need a separate plan. For items you have permission to move, copy them into a personal collection before importing.",
      },
      {
        name: "JabRef",
        fit: "If your coauthors share a .bib file, open a copy in JabRef. You can edit BibTeX or biblatex records in the file your paper already uses.",
        tradeoff: "Mendeley Reference Manager’s desktop Export All command exports reference data only. Keep the PDFs separately and check how you’ll retrieve your annotations.",
      },
    ],
    checks: [
      {
        task: "Choose a chapter with a journal article, a book chapter and two papers by the same author in the same year. Save a separate working copy.",
        pass: "You have the original bibliography to compare against and can identify which add-in created the Word citations or which .bib file LaTeX reads.",
      },
      {
        task: "After import, open one annotated PDF and locate a comment you remember.",
        pass: "The right document opens at the expected page and you can retrieve the comment. A record with a title and DOI alone doesn’t count.",
      },
      {
        task: "In a copy of a Mendeley Desktop Word draft, use Zotero to change a page number and refresh the bibliography.",
        pass: "The citation remains editable and the source appears once. If the draft used Mendeley Cite, time a manual replacement before committing to the whole chapter.",
      },
      {
        task: "For LaTeX, compile the copied chapter with the candidate .bib file and inspect the build log.",
        pass: "Every citation key resolves, both same-year papers appear and the book chapter still lists its editors and page range.",
      },
    ],
    sources: [
      { label: "Zotero’s Mendeley import and Word citation limits", url: "https://www.zotero.org/support/kb/mendeley_import" },
      { label: "Mendeley Reference Manager export formats", url: "https://www.mendeley.com/guides/mendeley-reference-manager/08-exporting-references" },
      { label: "How JabRef stores BibTeX and biblatex libraries", url: "https://docs.jabref.org/cite/bibtex-and-biblatex" },
    ],
    next: [],
  },
};
