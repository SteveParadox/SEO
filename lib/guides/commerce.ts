import type { EvaluationGuide } from "../evaluation-guides";

export const commerce: Record<string, EvaluationGuide & { title: string; description: string }> = {
  "alternatives/square": {
    title: "Square alternatives for retail and in-person payments",
    description: "Compare Shopify POS, Clover and Stripe Terminal. See when a lower card rate costs more and how to test a return before switching registers.",
    revisedAt: "2026-12-20",
    heading: "How much would a different register save?",
    summary: "A café and a furniture shop can put the same $10,000 through a register and end up paying different fees. Suppose a new processor cuts the rate by 0.3 percentage points but adds 5 cents per sale. You save $30 on volume. At 1,000 sales you pay $50 extra in fixed fees, so the switch costs $20. At 100 sales you save $25. That example excludes equipment and subscriptions.",
    choices: [
      {
        name: "Shopify POS",
        fit: "A good place to start if your shop already sells on Shopify and customers collect online orders at the counter.",
        tradeoff: "If people also return web purchases in the shop, include POS Pro in your quote for the locations that handle those returns.",
      },
      {
        name: "Clover",
        fit: "Consider a Station if you want a fixed checkout with hardware and software on one monthly bill.",
        tradeoff: "Clover quotes processing separately. Ask what you would owe on the equipment if you closed a location halfway through the term.",
      },
      {
        name: "Stripe Terminal",
        fit: "Consider it if you have a checkout app and want to take card payments inside it. A repair shop could link a reader payment to a work order.",
        tradeoff: "Budget for a compatible app or developer time. Someone still has to build or supply the screen staff use for refunds and inventory.",
      },
    ],
    checks: [
      {
        task: "Check support for the country where the shop operates and the exact reader you intend to use.",
        pass: "The provider supports that combination. Any replacement hardware appears in the quote.",
      },
      {
        task: "Split last month’s card sales into in-person and online payments. Multiply each subtotal by its quoted rate, then add the per-sale fees and monthly charges.",
        pass: "You can compare the total with the same month on Square, including software and equipment at every location.",
      },
      {
        task: "In a demo store, start with five units. Sell two together, then refund and restock one.",
        pass: "The customer gets one unit’s price and applicable tax back. Four units remain available, with the refund tied to the original sale.",
      },
      {
        task: "Find an order placed before the proposed switch and walk through a return with the person who opens the shop.",
        pass: "They know where to find the payment and which account can refund it, even if the receipt came from Square.",
      },
    ],
    sources: [
      { label: "Square US fees by payment method", url: "https://squareup.com/us/en/pricing" },
      { label: "Shopify POS pickup, exchanges and returns", url: "https://www.shopify.com/pos/features" },
      { label: "Clover Station pricing and subscription terms", url: "https://www.clover.com/pricing/station-pricing" },
      { label: "Stripe Terminal integration options", url: "https://docs.stripe.com/terminal" },
    ],
    next: [{ label: "Compare Stripe, PayPal and Square", href: "/comparisons/stripe-vs-paypal-vs-square" }],
  },
  "alternatives/google-domains": {
    title: "Google Domains alternatives after the Squarespace move",
    description: "Find your old Google Domains registration, compare Cloudflare and Namecheap, and check what happens to email forwarding if you transfer.",
    revisedAt: "2026-12-20",
    heading: "Where your domain went and whether to move it again",
    summary: "Start in the Squarespace domains dashboard with the email you used for Google Domains. Google Cloud Domains was a separate service and stayed with Google Cloud. If the website works but messages to an address like hello@example.com have stopped arriving, check forwarding first. You may be able to restore it without transferring the domain.",
    choices: [
      {
        name: "Squarespace Domains",
        fit: "Keep the migrated registration here if all you need is to renew the name or point it at a new website.",
        tradeoff: "If you used Google’s forwarding service with custom nameservers, check the forwarding records at the company that actually hosts your DNS.",
      },
      {
        name: "Namecheap",
        fit: "Consider it when an independent DNS provider already handles the website and mail. A registrar transfer preserves the nameserver settings.",
        tradeoff: "Those settings only work while the old DNS service stays active. Check whether it ends when the registration leaves.",
      },
      {
        name: "Cloudflare Registrar",
        fit: "A shorter move if Cloudflare already hosts your DNS and you want renewals in the same account.",
        tradeoff: "Cloudflare requires its nameservers. If another host requires you to keep its nameservers, resolve that conflict before you transfer.",
      },
    ],
    checks: [
      {
        task: "Look up the registrar, nameservers and renewal date for the exact domain. Check whether the destination supports its ending.",
        pass: "You can access the registration and the DNS settings, even if they live in different accounts.",
      },
      {
        task: "Save the records for the root domain, www, incoming mail (MX) and email verification (TXT). List each forwarding address separately.",
        pass: "Every address has a destination inbox and a service that will still forward messages after the move.",
      },
      {
        task: "If you need new nameservers, compare both sets of records and review the destination’s DNSSEC instructions before changing anything.",
        pass: "The records match your plan and you know how to handle any existing DNSSEC configuration. If DNS stays put, confirm it remains active.",
      },
      {
        task: "After each change, open both web addresses and send a message from an unrelated mailbox to each alias.",
        pass: "Both web addresses reach the intended site. Each test message arrives in the right inbox and a reply reaches the sender.",
      },
    ],
    sources: [
      { label: "Squarespace guide to finding a former Google domain", url: "https://support.squarespace.com/hc/en-us/articles/115003671428-Find-your-domain-provider" },
      { label: "Restore domain and email forwarding after migration", url: "https://support.squarespace.com/hc/en-us/articles/46213669097101-Restore-domain-and-email-forwarding-after-migration" },
      { label: "Namecheap on nameservers during a transfer", url: "https://www.namecheap.com/support/knowledgebase/article.aspx/257/83/will-the-nameservers-associated-with-my-domain-be-transferred-over/" },
      { label: "Cloudflare transfer requirements", url: "https://developers.cloudflare.com/registrar/get-started/transfer-domain-to-cloudflare/" },
    ],
    next: [],
  },
  "alternatives/bluehost": {
    title: "Bluehost alternatives for moving a WordPress site",
    description: "Compare SiteGround and Hostinger with a Bluehost renewal. Work out the second-year cost and catch missing orders, images or mail before switching.",
    revisedAt: "2026-12-20",
    heading: "What happens to the orders placed during the move?",
    summary: "SiteGround lets you copy a WordPress site with a plugin. Hostinger accepts migration requests using a backup. Either way, a copy taken at noon can miss a sale at 1 pm. For a busy shop, decide how to carry over those late orders before choosing a host. For a blog, compare the renewal bill and how much work the move takes.",
    choices: [
      {
        name: "SiteGround",
        fit: "If you can install plugins on a single WordPress site, use a migration token from Site Tools to start the copy yourself.",
        tradeoff: "SiteGround excludes an entire WordPress Multisite network from the plugin route. Ask about a separate migration if you manage several sites that way.",
      },
      {
        name: "Hostinger",
        fit: "Consider a migration request if you have a backup from Bluehost and prefer to hand over the site copy.",
        tradeoff: "Check that your target plan qualifies and that your backup includes the database. A folder of images and themes alone will leave the posts behind.",
      },
    ],
    checks: [
      {
        task: "Get the actual renewal total from Bluehost and price the same period elsewhere. For a 12-month offer, include the next 12 months at renewal.",
        pass: "Your two-year totals include mailboxes, backups and the domain once each. Record any longer upfront commitment separately.",
      },
      {
        task: "Preview an old article with images, download a file and open a page with a custom address on the copied site.",
        pass: "The images and file come from the intended host. The old page address still works without sending you back to Bluehost.",
      },
      {
        task: "Record the last order or form submission in the copy. Compare it with the live site just before switching traffic.",
        pass: "Every later entry has a place in the final database. For a store, arrange a brief checkout pause or a final sync that avoids duplicate orders.",
      },
      {
        task: "Submit the contact form and send a separate email to the business inbox after the change.",
        pass: "Both arrive. You know where the mailbox is hosted and which service must remain active before cancelling anything at Bluehost.",
      },
    ],
    sources: [
      { label: "Bluehost renewal pricing", url: "https://www.bluehost.com/help/article/renewal-price-faq" },
      { label: "SiteGround transfer options and Multisite limits", url: "https://www.siteground.com/kb/how_is_a_website_transfered" },
      { label: "Start a copy with SiteGround Migrator", url: "https://www.siteground.com/kb/transfer-website-wordpress-migrator" },
      { label: "Hostinger migration requests and backup uploads", url: "https://www.hostinger.com/support/4455931-how-to-migrate-a-website-to-hostinger/" },
    ],
    next: [],
  },
  "alternatives/cal-com": {
    title: "Cal.com alternatives for solo and team bookings",
    description: "Compare Google Calendar and Calendly with Cal.com. Test a solo booking link, a shared interview and a sales call that needs only one available host.",
    revisedAt: "2026-12-20",
    heading: "Does the meeting need one host or everyone?",
    summary: "For solo appointments, try the booking page in Google Calendar first. For a team, Calendly can assign a call to one available person or find a time everyone can attend. Cal.com already supports both. If a booking link shows too few slots, check whether it requires the whole team for a call that one person could take.",
    choices: [
      {
        name: "Google Calendar appointment schedules",
        fit: "Useful for a tutor or consultant who already keeps client sessions and time off in one Google calendar.",
        tradeoff: "Checking conflicts on a secondary calendar requires an eligible Google Workspace or Google One plan. That matters if personal appointments live elsewhere.",
      },
      {
        name: "Calendly",
        fit: "Use Round Robin for a demo that any available rep can take. Use Collective for a panel interview that needs both interviewers.",
        tradeoff: "Check which plan covers your event types and how many hosts need seats. If a manager must attend, add them as a required host so a conflict can block the slot.",
      },
    ],
    checks: [
      {
        task: "Set up a 30-minute test appointment. Block half an hour starting at 10 am on a calendar that should prevent bookings.",
        pass: "A visitor cannot book the occupied half hour. The next free slot appears if your buffer and notice settings allow it.",
      },
      {
        task: "For a two-host team, give Ada only 9 am and noon, and Ben only noon and 3 pm on the same day in the same time zone.",
        pass: "A link for either host offers all three times. A link requiring both offers only noon. For a solo practice, verify that only your own slots appear.",
      },
      {
        task: "Book a slot from a guest calendar in another time zone, then move it to another available time.",
        pass: "Host and guest see the same instant in local time. Only the replacement meeting is active, with the correct video link.",
      },
      {
        task: "Try to book the replacement time again from another browser, then cancel the rescheduled appointment.",
        pass: "A solo host cannot be booked twice. A round robin team can accept a second call only if another host is free. Cancellation releases the right calendar.",
      },
    ],
    sources: [
      { label: "Google Calendar appointment schedules", url: "https://support.google.com/calendar/answer/10729749" },
      { label: "Google Calendar conflict checks and account limits", url: "https://support.google.com/calendar/answer/16287054?hl=en" },
      { label: "Calendly event types", url: "https://calendly.com/help/about-scheduling" },
      { label: "Cal.com round robin and collective availability", url: "https://cal.com/features/round-robin" },
    ],
    next: [],
  },
};
