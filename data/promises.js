// ============================================================
// DID THEY DELIVER — Data (PMs, Channels, Stats)
// Sources: Full Fact, Channel 4 FactCheck, BBC, Hansard, ONS
// ============================================================

// Key stats — update in one place; lastUpdated for transparency
const STATS = {
  lastUpdated: '2026-12',
  nhsWaiting: '7.40M',
  nhsWaitingSrc: 'https://www.england.nhs.uk/statistics/statistical-work-areas/rtt-waiting-times/',
  netMigration: '77,000',
  netMigrationYear: 'YE Jun 2026 (provisional)',
  netMigrationSrc: 'https://www.ons.gov.uk/peoplepopulationandcommunity/populationandmigration/internationalmigration',
  cpi: '3.6%',
  cpiSrc: 'https://www.ons.gov.uk/economy/inflationandpriceindices',
  housePrice: '£272,000',
  housePriceSrc: 'https://www.ons.gov.uk/economy/inflationandpriceindices/housepriceindices',
  threatLevel: 'SEVERE',
  threatSrc: 'https://www.mi5.gov.uk/threats-and-advice/terrorism-threat-levels',
  nhsMedianWeeks: 12,
  nhsTargetWeeks: 18,
  nhsChangeSince2010: '+184%',
  migTarget10k: '~10K',
  migPeak: '944K',
  migPeakYear: '2023'
};

const PMS = [
  { id: 'burnham', fn: 'Andy', ln: 'Burnham', years: 'Jul 2026–Present', party: 'Labour', cls: 'lab', active: true, since: '2026-07-20', days: null, broken: 0, kept: 2, partial: 0, pending: 7, approval: '—', appSrc: 'Too early to poll', appBadge: 'TOO EARLY TO JUDGE',
    verdict: 'In office since 20 July 2026. Early pledges on devolution, energy VAT and rough sleeping; most flagship commitments not yet due.',
    pledges: [
      { p: "Remove VAT from domestic electricity bills", k: true, n: "Took effect 1 October 2026. ~£45/yr typical saving. Temporary — funded only until March 2027." },
      { p: "Scrap the national digital ID scheme", k: true, n: "Cancelled. Ministers said it freed ~£1.8bn over three years, used partly to fund the electricity VAT cut." },
      { p: "Unfreeze the tax personal allowance", k: 'n', n: "He raised the frozen allowance as a concern while campaigning, then said after taking office that no immediate change was planned." },
      { p: "End rough sleeping in England", k: 'n', n: "£442m package announced August 2026. Outcome not yet measurable." },
      { p: "£2 bus fare cap outside London", k: 'n', n: "Announced, backed by £400m, due to start January 2027." },
      { p: "Biggest council housebuilding programme since the war", k: 'n', n: "Committed; Right to Buy settlement announced. Homes started not yet measurable." },
      { p: "National Care Service, free at the point of use", k: 'n', n: "Committed for the next Parliament. Casey Commission to report summer 2027. Funded partly via triple lock change from April 2030." },
      { p: "Devolve power / \"rewire the state\", No 10 North", k: 'n', n: "Framework published July 2026. Local income tax share for mayors due 2028." },
      { p: "Publish a 10-year plan for Britain", k: 'n', n: "Announced but not published by December 2026." }
    ]
  },
  { id: 'starmer', fn: 'Keir', ln: 'Starmer', years: '2024–2026', party: 'Labour', cls: 'lab', active: false, days: 745, broken: 5, kept: 0, partial: 5, pending: 0, approval: '−66', appSrc: 'Ipsos Sept 2025', appBadge: 'LOWEST IPSOS RATING ON RECORD',
    verdict: '5 of 10 tracked pledges broken. Lowest Ipsos net satisfaction for any Prime Minister (Sept 2025).',
    pledges: [
      { p: "No tax rises on working people", k: false, n: "Employee National Insurance stayed at 8%, but the employer rate rose from 13.8% to 15% in April 2025. The OBR expected most of the cost to pass to workers, mainly through lower wages. Whether this breaks the wording is disputed." },
      { p: "Cut energy bills by £300", k: 'p', n: "A 2024 campaign promise with a 2030 date. It had not been delivered when he left office, and was not yet due." },
      { p: "End hotel use for asylum seekers", k: 'p', n: "Numbers in hotels fell to 13,185 by September 2026, more than half below June 2024, but hotels were still in use." },
      { p: "Protect winter fuel payment for all pensioners", k: 'p', n: "Means-tested in 2024. In June 2025 the government restored it for pensioners with incomes up to £35,000." },
      { p: "Defend free movement", k: false, n: "A 2020 leadership pledge. By November 2022 he said free movement would not return." },
      { p: "Nationalise rail, mail, energy and water", k: 'p', n: "Rail begun; mail, energy, water stalled indefinitely. No timeline for completion." },
      { p: "Abolish tuition fees", k: false, n: "A 2020 leadership pledge, dropped in 2023." },
      { p: "Day-one unfair dismissal rights", k: false, n: "The government settled on a six-month qualifying period instead of day one." },
      { p: "Ethics and integrity commission", k: false, n: "Downgraded to rebrand of existing watchdog bodies. No new independent commission created." },
      { p: "Reduce NHS waiting times", k: 'p', n: "The list fell from about 7.62 million in July 2024 to 7.33 million in July 2026. The 18-week standard was still far from met." }
    ]
  },
  { id: 'sunak', fn: 'Rishi', ln: 'Sunak', years: '2022–2024', party: 'Conservative', cls: 'con', days: 619, broken: 4, kept: 1, partial: 0, pending: 0, approval: '−40', appSrc: '2024 election', appBadge: '',
    verdict: 'Mixed record on 5 pledges. Lost 2024 election by historic landslide.',
    pledges: [
      { p: "Halve inflation by end of 2023", k: true, n: "Fell from 10.7% to 4.0% by December 2023. Bank of England rate rises and lower global energy prices did most of the work." },
      { p: "Grow the economy", k: false, n: "The economy shrank in the second half of 2023, a technical recession, and grew very little over the year." },
      { p: "Reduce NHS backlogs", k: false, n: "The waiting list reached a record 7.77 million in September 2023 and was higher when he left office than when he made the pledge." },
      { p: "Stop the boats", k: false, n: "29,437 people crossed by small boat in 2023, down from 45,755 in 2022, then 36,816 in 2024. Crossings were not stopped, and no asylum claim was processed in Rwanda." },
      { p: "Cut debt as % of GDP", k: false, n: "Debt rose from 100% to over 101% of GDP during tenure. Fiscal drag raised effective taxes but deficit remained stubborn." }
    ]
  },
  { id: 'truss', fn: 'Liz', ln: 'Truss', years: 'Sep–Oct 2022', party: 'Conservative', cls: 'con', days: 49, broken: 4, kept: 0, partial: 1, pending: 0, approval: '−60', appSrc: '49 days', appBadge: 'SHORTEST-SERVING PM IN HISTORY',
    verdict: '49 days. Mini-budget crashed the pound. Mortgage rates spiked across the UK. Resigned.',
    pledges: [
      { p: "Unfunded £45bn tax cuts without market disruption", k: false, n: "The pound fell to a record low against the dollar, gilt yields spiked and the Bank of England stepped in. Mortgage rates rose sharply." },
      { p: "Growth, growth, growth agenda", k: false, n: "Economy shrank. OBR forecasts publicly ignored. Successor Sunak abandoned growth agenda for fiscal tightening within weeks." },
      { p: "No return to austerity", k: false, n: "Successor Sunak announced significant spending cuts immediately after taking office. Truss's anti-austerity stance discredited." },
      { p: "Energy price guarantee", k: 'p', n: "Announced but Truss resigned before full implementation. Hunt continued the scheme under modified terms." },
      { p: "Stability and competence in government", k: false, n: "Markets rejected her policy within hours. Chancellor sacked after two weeks. Prime Minister resigned after 49 days. Historic loss of confidence." }
    ]
  },
  { id: 'johnson', fn: 'Boris', ln: 'Johnson', years: '2019–2022', party: 'Conservative', cls: 'con', days: 1140, broken: 6, kept: 1, partial: 1, pending: 0, approval: '−35', appSrc: 'Partygate 2022', appBadge: '',
    verdict: '40 hospitals pledge off track. Partygate. Announced resignation July 2022.',
    pledges: [
      { p: "40 new hospitals by 2030", k: false, n: "In July 2023 the National Audit Office found the plans would give 32 hospitals meeting the government's own definition, not 40, and that eight schemes had slipped into the 2030s." },
      { p: "Get Brexit Done", k: 'p', n: "Deal signed but Northern Ireland Protocol created ongoing disputes. By 2022, UK threatening unilateral override of its own agreement." },
      { p: "No checks on goods to Northern Ireland", k: false, n: "Northern Ireland Protocol introduced exactly those checks. Johnson promised no checks but his own deal included them." },
      { p: "50,000 more nurses", k: true, n: "The government reported 51,245 more full-time equivalent nurses by September 2023 than in September 2019. The target was met after Johnson left office." },
      { p: "Rules are rules — COVID compliance", k: false, n: "Partygate: police investigated 12 gatherings and issued 126 fixed penalty notices. Johnson was fined for a birthday gathering during lockdown." },
      { p: "World-beating Test and Trace system", k: false, n: "In March 2021 the Public Accounts Committee found no clear evidence it had made a measurable difference. £37bn was the two-year budget, not the amount spent." },
      { p: "Levelling up the North", k: false, n: "Regional inequality widened 2019–2022 per ONS data. London and South East continued to attract investment; Northern regions stagnated." },
      { p: "No tax rises (2019 manifesto)", k: false, n: "The manifesto ruled out raising the rates of income tax, National Insurance and VAT. National Insurance rates rose in April 2022." }
    ]
  },
  { id: 'may', fn: 'Theresa', ln: 'May', years: '2016–2019', party: 'Conservative', cls: 'con', days: 1106, broken: 5, kept: 1, partial: 2, pending: 0, approval: '−30', appSrc: 'Exit 2019', appBadge: '',
    verdict: '"Strong and stable government." Lost majority in snap election. Brexit rejected 3 times. Resigned.',
    pledges: [
      { p: "Brexit means Brexit — we will leave the EU", k: 'p', n: "May triggered Article 50 and negotiated a deal, but Parliament rejected it. The UK left in January 2020 under Boris Johnson." },
      { p: "No hard border in Ireland", k: 'p', n: "Her deal's UK-wide backstop was designed to keep the land border open, but Parliament rejected it. The Northern Ireland Protocol, with checks across the Irish Sea, was agreed by Johnson in 2019." },
      { p: "£20bn extra for NHS by 2023", k: true, n: "Delivered via NHS Long Term Plan (2018). Largely implemented, though healthcare professionals argued increases barely kept pace with demand." },
      { p: "Fix the social care crisis", k: false, n: "Dementia tax U-turn within days of manifesto launch. No reform passed. Crisis remains unresolved." },
      { p: "Reduce net migration to tens of thousands", k: false, n: "Net migration remained 200k+ throughout tenure. Target missed every single year. No policy achieved meaningful reduction." },
      { p: "Grammar school expansion", k: false, n: "Policy quietly dropped after failing to secure parliamentary support. No expansion occurred." },
      { p: "No snap election", k: false, n: "Called snap election June 2017. Lost overall majority. Government became dependent on DUP confidence and supply agreement." },
      { p: "Strong and stable government", k: false, n: "Lost majority in 2017 snap election. Propped up by DUP. Suffered three historic parliamentary defeats on Brexit Withdrawal Agreement." }
    ]
  },
  { id: 'cameron', fn: 'David', ln: 'Cameron', years: '2010–2016', party: 'Conservative', cls: 'con', days: 2255, broken: 3, kept: 5, partial: 0, pending: 0, approval: '+3', appSrc: '2015 election', appBadge: '',
    verdict: 'Net migration peaked at 330K against "tens of thousands" target. Gambled Brexit referendum and resigned.',
    pledges: [
      { p: "Eliminate the deficit by 2015", k: false, n: "Deficit was still £57 billion when he resigned in 2016. OBR confirmed miss of target by significant margin. Goal posts moved after 2015." },
      { p: "Ring-fence NHS budget", k: true, n: "NHS spending rose in real terms throughout his tenure. Ring-fence was maintained despite austerity elsewhere." },
      { p: "Reduce net migration to tens of thousands", k: false, n: "Hit record 330,000 net migration in 2015. Target missed every single year. No policy measure achieved promised reduction." },
      { p: "Legislate for same-sex marriage", k: true, n: "Marriage (Same Sex Couples) Act 2013 passed and implemented. Landmark achievement against party opposition." },
      { p: "No top-down reorganisation of the NHS", k: false, n: "Health and Social Care Act 2012 fundamentally restructured NHS through CCGs and private sector competition." },
      { p: "Hold EU referendum and accept the result", k: true, n: "Held the referendum June 2016, accepted the Leave result, then immediately resigned rather than implement it." },
      { p: "Protect overseas aid at 0.7% of GDP", k: true, n: "International Development Act 2015 enshrined 0.7% commitment in law. Maintained throughout his tenure." },
      { p: "Introduce the 'Pupil Premium'", k: true, n: "Delivered. Extra funding per disadvantaged pupil implemented from 2010. Continued throughout government." }
    ]
  },
  { id: 'brown', fn: 'Gordon', ln: 'Brown', years: '2007–2010', party: 'Labour', cls: 'lab', days: 1049, broken: 4, kept: 4, partial: 0, pending: 0, approval: '−35', appSrc: '2010 election', appBadge: '',
    verdict: '"No more boom and bust." Worst financial crash since the 1930s happened on his watch.',
    pledges: [
      { p: "\"No more boom and bust\"", k: false, n: "The 2008 financial crisis was the worst since the Great Depression. The boom-bust cycle had decisively returned." },
      { p: "Stabilise the banking system during crisis", k: true, n: "£500bn bailout of RBS, Lloyds HBOS was decisive and widely credited internationally as preventing complete collapse." },
      { p: "Maintain the 10p tax rate", k: false, n: "Abolished in 2007 Budget. Forced humiliating U-turn after backbench rebellion led by Frank Field. Compensation paid to affected taxpayers." },
      { p: "Hold a referendum on the EU constitution", k: false, n: "Signed Lisbon Treaty without referendum, claiming it was a \"reform treaty\" not a constitution. Seen as breaking spirit of the pledge." },
      { p: "Reduce NHS waiting times to 18 weeks", k: true, n: "18-week referral-to-treatment target met by 2008. A&E waiting times also fell. Record investment in hospital building and staff training." },
      { p: "Reform the House of Lords", k: false, n: "Partial reform only. Hereditary peers largely retained. No major constitutional change delivered during his tenure." },
      { p: "Not call a snap election in 2007", k: true, n: "Despite extended \"will he / won't he\" speculation, Brown did not call an early election. Widely mocked at the time but technically kept." },
      { p: "Investment in SureStart children's centres", k: true, n: "2,500+ centres opened, providing early intervention, education, health services and support for disadvantaged families." }
    ]
  },
  { id: 'blair', fn: 'Tony', ln: 'Blair', years: '1997–2007', party: 'Labour', cls: 'lab', days: 3708, broken: 3, kept: 5, partial: 0, pending: 0, approval: '+30', appSrc: 'Peak 2001', appBadge: '',
    verdict: 'Iraq War. Tuition fees introduced then trebled. PFI debt still costing the NHS billions today.',
    pledges: [
      { p: "No top-up tuition fees (2001 manifesto)", k: false, n: "The 2001 manifesto ruled out top-up fees. Parliament passed variable fees of up to £3,000 in 2004, charged from 2006. Flat fees of £1,000 had already arrived in 1998." },
      { p: "Iraq has WMD deployable in 45 minutes", k: false, n: "Intelligence was wrong. No WMD found. 179 British deaths, 150,000–600,000 Iraqi deaths. Chilcot Inquiry (2016): avoidable." },
      { p: "Reduce NHS waiting lists", k: true, n: "18-week target introduced and largely met. Waiting lists fell significantly. Major investment in hospitals and staff." },
      { p: "Deliver Scottish Parliament and Welsh Assembly", k: true, n: "Both established via referendums in 1997. Began sitting in 1999. Permanent constitutional change delivered." },
      { p: "Education, Education, Education — raise standards", k: true, n: "GCSE pass rates rose, primary SATs improved, Academies programme launched. School standards rose significantly." },
      { p: "Fox hunting ban", k: true, n: "Hunting Act 2004 passed after long battle with House of Lords. Long-standing Labour pledge delivered." },
      { p: "Keep Britain out of the Euro", k: true, n: "Five economic tests not met. UK never joined Eurozone. Policy held throughout tenure." },
      { p: "No return to boom and bust", k: false, n: "Economic stability held during Blair tenure, but 2008 crisis hit weeks after he left office. Later governments inherited financial collapse." }
    ]
  }
];
